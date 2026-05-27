#include "core/mod_sync.h"
#include "core/paths.h"

#include <QCryptographicHash>
#include <QDateTime>
#include <QFile>
#include <QFileInfo>
#include <QJsonDocument>
#include <QJsonObject>
#include <QNetworkAccessManager>
#include <QNetworkReply>
#include <QNetworkRequest>
#include <QSaveFile>

namespace {
    constexpr const char *kBaseUrl = "http://148.113.162.146:8193/downloads";
}

ModSync::ModSync(QObject *parent)
    : QObject(parent), nam_(new QNetworkAccessManager(this)) {}

ModSync::~ModSync() {
    delete currentFile_;
    delete currentHash_;
}

QVector<ModSync::ModSpec> ModSync::defaultMods() {
    return {
        ModSpec{ "orbitclient", QString("%1/.orbitclient").arg(kBaseUrl), ".orbitclient.jar" },
        ModSpec{ "optifine",    QString("%1/.optifine").arg(kBaseUrl),    ".optifine.jar" },
    };
}

QHash<QString, ModSync::CacheEntry> ModSync::loadCache() const {
    QHash<QString, CacheEntry> out;
    QFile f(Paths::modEtagsCacheFile());
    if (!f.open(QIODevice::ReadOnly)) return out;
    const auto doc = QJsonDocument::fromJson(f.readAll());
    if (!doc.isObject()) return out;
    const QJsonObject root = doc.object();
    for (auto it = root.constBegin(); it != root.constEnd(); ++it) {
        const QJsonObject o = it.value().toObject();
        CacheEntry e;
        e.etag         = o.value("etag").toString();
        e.lastModified = o.value("lastModified").toString();
        e.sha256       = o.value("sha256").toString();
        e.size         = static_cast<qint64>(o.value("size").toDouble());
        out.insert(it.key(), e);
    }
    return out;
}

void ModSync::saveCache(const QHash<QString, CacheEntry> &cache) const {
    QJsonObject root;
    for (auto it = cache.constBegin(); it != cache.constEnd(); ++it) {
        QJsonObject o;
        o.insert("etag", it.value().etag);
        o.insert("lastModified", it.value().lastModified);
        o.insert("sha256", it.value().sha256);
        o.insert("size", static_cast<double>(it.value().size));
        root.insert(it.key(), o);
    }
    QSaveFile f(Paths::modEtagsCacheFile());
    if (!f.open(QIODevice::WriteOnly)) return;
    f.write(QJsonDocument(root).toJson(QJsonDocument::Indented));
    f.commit();
}

void ModSync::start(const QVector<ModSpec> &mods) {
    queue_ = mods;
    currentIndex_ = -1;
    downloadingAnnounced_ = false;
    cache_ = loadCache();
    emit started();
    syncNext();
}

void ModSync::syncNext() {
    ++currentIndex_;
    if (currentIndex_ >= queue_.size()) {
        saveCache(cache_);
        emit progress(100, {});
        emit finished();
        return;
    }

    const ModSpec &spec = queue_[currentIndex_];
    const int basePct = (currentIndex_ * 100) / qMax(1, queue_.size());
    downloadingAnnounced_ = false;
    emit checking(spec.id);
    emit progress(basePct, spec.id);

    QNetworkRequest req((QUrl(spec.url)));
    req.setRawHeader("User-Agent", "CookiesClientLauncher/1.0");
    req.setAttribute(QNetworkRequest::RedirectPolicyAttribute, QNetworkRequest::NoLessSafeRedirectPolicy);
    req.setHeader(QNetworkRequest::ContentTypeHeader, "application/octet-stream");

    const QString localPath = Paths::modsDir().filePath(spec.filename);
    const auto it = cache_.constFind(spec.id);
    const bool haveLocal = QFile::exists(localPath);
    if (haveLocal && it != cache_.constEnd()) {
        if (!it->etag.isEmpty())         req.setRawHeader("If-None-Match",     it->etag.toUtf8());
        if (!it->lastModified.isEmpty()) req.setRawHeader("If-Modified-Since", it->lastModified.toUtf8());
    }

    QNetworkReply *reply = nam_->get(req);

    // Prepare a streaming sink only on 200 OK; if we get 304 we'll discard.
    delete currentFile_;  currentFile_ = nullptr;
    delete currentHash_;  currentHash_ = new QCryptographicHash(QCryptographicHash::Sha256);

    const QString modId = spec.id;
    connect(reply, &QNetworkReply::downloadProgress, this,
            [this, reply, basePct, count = queue_.size(), modId](qint64 r, qint64 t) {
        if (t <= 0) return;
        const int status = reply->attribute(QNetworkRequest::HttpStatusCodeAttribute).toInt();
        if (status == 200 && !downloadingAnnounced_) {
            downloadingAnnounced_ = true;
            emit downloading(modId);
        }
        const int local = static_cast<int>((100 * r) / t);
        const int pct = basePct + local / qMax(1, count);
        emit progress(qBound(0, pct, 100), modId);
    });
    connect(reply, &QNetworkReply::readyRead, this, [this, reply, localPath, modId]() {
        const int status = reply->attribute(QNetworkRequest::HttpStatusCodeAttribute).toInt();
        if (status != 200) return;
        if (!downloadingAnnounced_) {
            downloadingAnnounced_ = true;
            emit downloading(modId);
        }
        if (!currentFile_) {
            Paths::modsDir(); // ensure exists
            currentFile_ = new QFile(localPath + ".part");
            currentFile_->open(QIODevice::WriteOnly | QIODevice::Truncate);
        }
        const QByteArray chunk = reply->readAll();
        currentFile_->write(chunk);
        currentHash_->addData(chunk);
    });
    connect(reply, &QNetworkReply::finished, this, [this, reply]() { handleReply(reply); });
}

void ModSync::handleReply(QNetworkReply *reply) {
    reply->deleteLater();
    const ModSpec &spec = queue_[currentIndex_];
    const int status = reply->attribute(QNetworkRequest::HttpStatusCodeAttribute).toInt();

    if (reply->error() != QNetworkReply::NoError && status != 304) {
        if (currentFile_) { currentFile_->remove(); delete currentFile_; currentFile_ = nullptr; }
        emit failed(QStringLiteral("Failed to sync %1: %2").arg(spec.id, reply->errorString()));
        return;
    }

    if (status == 304) {
        // Local copy still current — nothing to do.
        delete currentFile_; currentFile_ = nullptr;
        delete currentHash_; currentHash_ = nullptr;
        syncNext();
        return;
    }

    if (status != 200) {
        emit failed(QStringLiteral("Unexpected HTTP status %1 for %2").arg(status).arg(spec.id));
        return;
    }

    const QString localPath = Paths::modsDir().filePath(spec.filename);
    if (currentFile_) {
        currentFile_->close();
        QFile::remove(localPath);
        if (!QFile::rename(currentFile_->fileName(), localPath)) {
            emit failed(QStringLiteral("Failed to install %1: rename failed").arg(spec.id));
            return;
        }
        delete currentFile_; currentFile_ = nullptr;
    }

    CacheEntry entry;
    entry.etag         = QString::fromUtf8(reply->rawHeader("ETag"));
    entry.lastModified = QString::fromUtf8(reply->rawHeader("Last-Modified"));
    entry.sha256       = currentHash_ ? currentHash_->result().toHex() : QString();
    entry.size         = QFileInfo(localPath).size();
    cache_.insert(spec.id, entry);

    delete currentHash_; currentHash_ = nullptr;

    syncNext();
}
