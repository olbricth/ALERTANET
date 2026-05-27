#include "core/asset_downloader.h"
#include "core/paths.h"

#include <QCryptographicHash>
#include <QDir>
#include <QFile>
#include <QFileInfo>
#include <QJsonArray>
#include <QJsonDocument>
#include <QJsonObject>
#include <QNetworkAccessManager>
#include <QNetworkReply>
#include <QNetworkRequest>
#include <QSaveFile>
#include <QUrl>

namespace {
    constexpr const char *kVersionManifestUrl =
        "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json";
    constexpr const char *kAssetBaseUrl =
        "https://resources.download.minecraft.net";

    void setCommonHeaders(QNetworkRequest &req) {
        req.setRawHeader("User-Agent", "CookiesClientLauncher/1.0");
        req.setAttribute(QNetworkRequest::RedirectPolicyAttribute,
                         QNetworkRequest::NoLessSafeRedirectPolicy);
    }

    qint64 jsonSize(const QJsonObject &o) {
        return static_cast<qint64>(o.value("size").toDouble());
    }

    QString sha1Hex(const QByteArray &data) {
        return QString::fromLatin1(QCryptographicHash::hash(data, QCryptographicHash::Sha1).toHex());
    }

    bool saveBytes(const QString &path, const QByteArray &body, QString *err = nullptr) {
        const QString parent = QFileInfo(path).absolutePath();
        if (!QDir().mkpath(parent)) {
            if (err) *err = QStringLiteral("could not create directory %1").arg(parent);
            return false;
        }
        // Clear a read-only attribute if a previous file is in the way, then
        // overwrite directly. QSaveFile's atomic rename trips on Windows when
        // the parent dir is in OneDrive / under AV file-locking.
        if (QFile::exists(path)) {
            QFile::setPermissions(path, QFile::ReadOwner | QFile::WriteOwner);
            QFile::remove(path);
        }
        QFile f(path);
        if (!f.open(QIODevice::WriteOnly | QIODevice::Truncate)) {
            if (err) *err = QStringLiteral("open(%1) failed: %2").arg(path, f.errorString());
            return false;
        }
        const qint64 written = f.write(body);
        f.close();
        if (written != body.size()) {
            if (err) *err = QStringLiteral("write(%1) truncated: %2").arg(path, f.errorString());
            return false;
        }
        return true;
    }
}

AssetDownloader::AssetDownloader(QObject *parent)
    : QObject(parent), nam_(new QNetworkAccessManager(this)) {}

AssetDownloader::~AssetDownloader() {
    resetCurrentDownload();
}

void AssetDownloader::ensure(const QString &vanillaVersion) {
    if (currentIndex_ >= 0 && currentIndex_ < queue_.size()) {
        emit failed(QStringLiteral("Asset download already running"));
        return;
    }

    vanillaVersion_ = vanillaVersion.trimmed().isEmpty()
        ? QStringLiteral("1.8.9")
        : vanillaVersion.trimmed();
    indexId_.clear();
    indexUrl_.clear();
    indexSha1_.clear();
    indexSize_ = 0;
    queue_.clear();
    currentIndex_ = -1;
    totalBytes_ = 0;
    doneBytes_ = 0;
    resetCurrentDownload();

    emit started();
    emit progress(0, {});

    const QString rel = QStringLiteral("versions/%1/%1.json").arg(vanillaVersion_);
    const QString existingJson = Paths::findInGameSources(rel);
    if (!existingJson.isEmpty()) {
        QFile f(existingJson);
        if (f.open(QIODevice::ReadOnly) && useVersionJson(f.readAll())) {
            fetchIndex();
            return;
        }
    }

    fetchVersionManifest();
}

void AssetDownloader::fetchVersionManifest() {
    QNetworkRequest req(QUrl(QString::fromLatin1(kVersionManifestUrl)));
    setCommonHeaders(req);

    QNetworkReply *reply = nam_->get(req);
    connect(reply, &QNetworkReply::finished, this, [this, reply]() {
        reply->deleteLater();
        const int status = reply->attribute(QNetworkRequest::HttpStatusCodeAttribute).toInt();
        const QByteArray body = reply->readAll();
        if (reply->error() != QNetworkReply::NoError || status < 200 || status >= 300) {
            emit failed(QStringLiteral("Failed to fetch Minecraft version manifest: %1")
                            .arg(reply->errorString()));
            return;
        }
        onVersionManifestReady(body);
    });
}

void AssetDownloader::onVersionManifestReady(const QByteArray &body) {
    QJsonParseError err;
    const QJsonDocument doc = QJsonDocument::fromJson(body, &err);
    if (err.error != QJsonParseError::NoError || !doc.isObject()) {
        emit failed(QStringLiteral("Minecraft version manifest is not valid JSON"));
        return;
    }

    const QJsonArray versions = doc.object().value("versions").toArray();
    for (const QJsonValue &v : versions) {
        const QJsonObject o = v.toObject();
        if (o.value("id").toString() == vanillaVersion_) {
            const QString url = o.value("url").toString();
            if (url.isEmpty()) break;
            fetchVersionJson(url);
            return;
        }
    }

    emit failed(QStringLiteral("Minecraft version %1 was not found in Mojang metadata")
                    .arg(vanillaVersion_));
}

void AssetDownloader::fetchVersionJson(const QString &url) {
    QNetworkRequest req{QUrl(url)};
    setCommonHeaders(req);

    QNetworkReply *reply = nam_->get(req);
    connect(reply, &QNetworkReply::finished, this, [this, reply]() {
        reply->deleteLater();
        const int status = reply->attribute(QNetworkRequest::HttpStatusCodeAttribute).toInt();
        const QByteArray body = reply->readAll();
        if (reply->error() != QNetworkReply::NoError || status < 200 || status >= 300) {
            emit failed(QStringLiteral("Failed to fetch Minecraft %1 metadata: %2")
                            .arg(vanillaVersion_, reply->errorString()));
            return;
        }
        onVersionJsonReady(body);
    });
}

void AssetDownloader::onVersionJsonReady(const QByteArray &body) {
    const QString path = Paths::versionsDir().filePath(
        QStringLiteral("%1/%1.json").arg(vanillaVersion_));
    if (!saveBytes(path, body)) {
        emit failed(QStringLiteral("Failed to write Minecraft %1 metadata").arg(vanillaVersion_));
        return;
    }

    if (!useVersionJson(body)) return;
    fetchIndex();
}

bool AssetDownloader::useVersionJson(const QByteArray &body) {
    QJsonParseError err;
    const QJsonDocument doc = QJsonDocument::fromJson(body, &err);
    if (err.error != QJsonParseError::NoError || !doc.isObject()) {
        emit failed(QStringLiteral("Minecraft %1 metadata is not valid JSON").arg(vanillaVersion_));
        return false;
    }

    const QJsonObject root = doc.object();
    const QJsonObject assetIndex = root.value("assetIndex").toObject();
    indexId_ = assetIndex.value("id").toString(root.value("assets").toString());
    indexUrl_ = assetIndex.value("url").toString();
    indexSha1_ = assetIndex.value("sha1").toString();
    indexSize_ = jsonSize(assetIndex);

    if (indexId_.isEmpty() || indexUrl_.isEmpty()) {
        emit failed(QStringLiteral("Minecraft %1 metadata does not include an asset index URL")
                        .arg(vanillaVersion_));
        return false;
    }
    return true;
}

void AssetDownloader::fetchIndex() {
    const QString rel = QStringLiteral("assets/indexes/%1.json").arg(indexId_);
    const QString existing = Paths::findInGameSources(rel);
    if (!existing.isEmpty()) {
        QFile f(existing);
        if (f.open(QIODevice::ReadOnly)) {
            const QByteArray body = f.readAll();
            const bool shaOk = indexSha1_.isEmpty() || sha1Hex(body) == indexSha1_;
            const bool sizeOk = indexSize_ <= 0 || body.size() == indexSize_;
            if (shaOk && sizeOk) {
                onIndexReady(body);
                return;
            }
        }
    }

    QNetworkRequest req{QUrl(indexUrl_)};
    setCommonHeaders(req);

    QNetworkReply *reply = nam_->get(req);
    connect(reply, &QNetworkReply::finished, this, [this, reply]() {
        reply->deleteLater();
        const int status = reply->attribute(QNetworkRequest::HttpStatusCodeAttribute).toInt();
        const QByteArray body = reply->readAll();
        if (reply->error() != QNetworkReply::NoError || status < 200 || status >= 300) {
            emit failed(QStringLiteral("Failed to fetch Minecraft asset index %1: %2")
                            .arg(indexId_, reply->errorString()));
            return;
        }
        if (!indexSha1_.isEmpty() && sha1Hex(body) != indexSha1_) {
            emit failed(QStringLiteral("Minecraft asset index %1 failed SHA-1 verification")
                            .arg(indexId_));
            return;
        }
        if (indexSize_ > 0 && body.size() != indexSize_) {
            emit failed(QStringLiteral("Minecraft asset index %1 has the wrong size").arg(indexId_));
            return;
        }
        onIndexReady(body);
    });
}

void AssetDownloader::onIndexReady(const QByteArray &body) {
    QJsonParseError err;
    const QJsonDocument doc = QJsonDocument::fromJson(body, &err);
    if (err.error != QJsonParseError::NoError || !doc.isObject()) {
        emit failed(QStringLiteral("Minecraft asset index %1 is not valid JSON").arg(indexId_));
        return;
    }

    const QJsonObject root = doc.object();
    const QJsonObject objects = root.value("objects").toObject();
    if (objects.isEmpty()) {
        emit failed(QStringLiteral("Minecraft asset index %1 has no objects").arg(indexId_));
        return;
    }

    QString writeErr;
    if (!writeIndexFile(body, &writeErr)) {
        emit failed(QStringLiteral("Failed to write Minecraft asset index %1 (%2)")
                        .arg(indexId_, writeErr));
        return;
    }
    queueMissing(objects);
}

void AssetDownloader::queueMissing(const QJsonObject &index) {
    queue_.clear();
    currentIndex_ = -1;
    totalBytes_ = 0;
    doneBytes_ = 0;

    for (auto it = index.constBegin(); it != index.constEnd(); ++it) {
        const QJsonObject obj = it.value().toObject();
        Asset asset;
        asset.path = it.key();
        asset.hash = obj.value("hash").toString();
        asset.size = jsonSize(obj);
        if (asset.hash.size() < 2) continue;

        totalBytes_ += qMax<qint64>(0, asset.size);
        const QString target = hashedPath(asset.hash);
        if (fileHasExpectedSize(target, asset.size)) {
            doneBytes_ += qMax<qint64>(0, asset.size);
            continue;
        }
        if (copyExistingObject(asset)) {
            doneBytes_ += qMax<qint64>(0, asset.size);
            continue;
        }
        queue_.append(asset);
    }

    const int pct = static_cast<int>((doneBytes_ * 100) / qMax<qint64>(1, totalBytes_));
    emit progress(qBound(0, pct, 100), {});

    if (queue_.isEmpty()) {
        emit progress(100, {});
        emit finished();
        return;
    }

    downloadNext();
}

void AssetDownloader::downloadNext() {
    resetCurrentDownload();
    ++currentIndex_;
    if (currentIndex_ >= queue_.size()) {
        emit progress(100, {});
        emit finished();
        return;
    }

    const Asset asset = queue_.at(currentIndex_);
    const QString target = hashedPath(asset.hash);
    QDir().mkpath(QFileInfo(target).absolutePath());
    QFile::remove(target + ".part");

    currentFile_ = new QFile(target + ".part");
    if (!currentFile_->open(QIODevice::WriteOnly | QIODevice::Truncate)) {
        emit failed(QStringLiteral("Failed to write asset %1").arg(asset.path));
        return;
    }
    currentHash_ = new QCryptographicHash(QCryptographicHash::Sha1);

    const QString url = QStringLiteral("%1/%2/%3")
        .arg(QString::fromLatin1(kAssetBaseUrl), asset.hash.left(2), asset.hash);
    QNetworkRequest req{QUrl(url)};
    setCommonHeaders(req);

    const qint64 baseDone = doneBytes_;
    QNetworkReply *reply = nam_->get(req);
    connect(reply, &QNetworkReply::downloadProgress, this,
            [this, baseDone](qint64 received, qint64 total) {
        Q_UNUSED(total);
        const qint64 bytes = baseDone + qMax<qint64>(0, received);
        const int pct = static_cast<int>((bytes * 100) / qMax<qint64>(1, totalBytes_));
        emit progress(qBound(0, pct, 100), {});
    });
    connect(reply, &QNetworkReply::readyRead, this, [this, reply]() {
        const QByteArray chunk = reply->readAll();
        if (currentFile_) currentFile_->write(chunk);
        if (currentHash_) currentHash_->addData(chunk);
    });
    connect(reply, &QNetworkReply::finished, this, [this, reply, asset]() {
        handleAssetReply(reply, asset);
    });
}

void AssetDownloader::handleAssetReply(QNetworkReply *reply, const Asset &asset) {
    reply->deleteLater();

    const QByteArray tail = reply->readAll();
    if (!tail.isEmpty()) {
        if (currentFile_) currentFile_->write(tail);
        if (currentHash_) currentHash_->addData(tail);
    }

    const int status = reply->attribute(QNetworkRequest::HttpStatusCodeAttribute).toInt();
    if (reply->error() != QNetworkReply::NoError || status < 200 || status >= 300) {
        const QString part = currentFile_ ? currentFile_->fileName() : QString();
        resetCurrentDownload();
        if (!part.isEmpty()) QFile::remove(part);
        emit failed(QStringLiteral("Failed to download asset %1: %2")
                        .arg(asset.path, reply->errorString()));
        return;
    }

    const QString resultHash = currentHash_
        ? QString::fromLatin1(currentHash_->result().toHex())
        : QString();
    const QString part = currentFile_ ? currentFile_->fileName() : QString();
    if (currentFile_) currentFile_->close();

    const bool sizeOk = asset.size <= 0 || QFileInfo(part).size() == asset.size;
    const bool hashOk = resultHash.compare(asset.hash, Qt::CaseInsensitive) == 0;
    if (!sizeOk || !hashOk) {
        resetCurrentDownload();
        if (!part.isEmpty()) QFile::remove(part);
        emit failed(QStringLiteral("Asset %1 failed verification").arg(asset.path));
        return;
    }

    const QString target = hashedPath(asset.hash);
    QFile::remove(target);
    if (!QFile::rename(part, target)) {
        resetCurrentDownload();
        QFile::remove(part);
        emit failed(QStringLiteral("Failed to install asset %1").arg(asset.path));
        return;
    }

    doneBytes_ += qMax<qint64>(0, asset.size);
    resetCurrentDownload();
    downloadNext();
}

bool AssetDownloader::writeIndexFile(const QByteArray &body, QString *err) {
    const QString path = Paths::assetsDir().filePath(
        QStringLiteral("indexes/%1.json").arg(indexId_));
    return saveBytes(path, body, err);
}

QString AssetDownloader::hashedPath(const QString &hash) const {
    return Paths::assetsDir().filePath(
        QStringLiteral("objects/%1/%2").arg(hash.left(2), hash));
}

QString AssetDownloader::dotMinecraftHashedPath(const QString &hash) const {
    return Paths::dotMinecraftDir().filePath(
        QStringLiteral("assets/objects/%1/%2").arg(hash.left(2), hash));
}

bool AssetDownloader::copyExistingObject(const Asset &asset) {
    const QString source = dotMinecraftHashedPath(asset.hash);
    if (!fileHasExpectedSize(source, asset.size)) return false;

    const QString target = hashedPath(asset.hash);
    QDir().mkpath(QFileInfo(target).absolutePath());
    QFile::remove(target);
    return QFile::copy(source, target) && fileHasExpectedSize(target, asset.size);
}

bool AssetDownloader::fileHasExpectedSize(const QString &path, qint64 size) const {
    const QFileInfo info(path);
    return info.isFile() && (size <= 0 || info.size() == size);
}

void AssetDownloader::resetCurrentDownload() {
    if (currentFile_) {
        if (currentFile_->isOpen()) currentFile_->close();
        delete currentFile_;
        currentFile_ = nullptr;
    }
    delete currentHash_;
    currentHash_ = nullptr;
}
