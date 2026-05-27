#ifndef ASSET_DOWNLOADER_H
#define ASSET_DOWNLOADER_H

#include <QObject>
#include <QString>
#include <QVector>

class QFile;
class QJsonObject;
class QNetworkAccessManager;
class QNetworkReply;
class QCryptographicHash;

// Reads the vanilla Minecraft version JSON (e.g. versions/1.8.9/1.8.9.json) to
// discover the asset index URL on piston-meta, downloads the index, walks its
// `objects` map, and fetches every object that's missing from
// <gameDir>/assets/objects/<hash[0:2]>/<hash> from resources.download.minecraft.net.
//
// Existing objects in %APPDATA%/.cookiesclient/assets/ are reused. Existing
// objects in %APPDATA%/.minecraft/assets/ are copied into .cookiesclient so the
// game can run from one complete assets_root. Everything else is downloaded.
class AssetDownloader : public QObject {
    Q_OBJECT
public:
    explicit AssetDownloader(QObject *parent = nullptr);
    ~AssetDownloader() override;

    // Begin. `vanillaVersion` is the version name whose JSON to read for
    // assetIndex info (typically the `inheritsFrom` of the Forge profile).
    void ensure(const QString &vanillaVersion);

signals:
    void started();
    void progress(int percent, const QString &label);
    void finished();
    void failed(const QString &message);

private:
    struct Asset {
        QString path;   // e.g. "minecraft/textures/dirt.png"
        QString hash;   // SHA-1 hex
        qint64  size = 0;
    };

    void fetchVersionManifest();
    void onVersionManifestReady(const QByteArray &body);
    void fetchVersionJson(const QString &url);
    void onVersionJsonReady(const QByteArray &body);
    bool useVersionJson(const QByteArray &body);

    void fetchIndex();
    void onIndexReady(const QByteArray &body);
    void queueMissing(const QJsonObject &index);
    void downloadNext();
    void handleAssetReply(QNetworkReply *reply, const Asset &asset);
    bool writeIndexFile(const QByteArray &body, QString *err = nullptr);

    QString hashedPath(const QString &hash) const;
    QString dotMinecraftHashedPath(const QString &hash) const;
    bool copyExistingObject(const Asset &asset);
    bool fileHasExpectedSize(const QString &path, qint64 size) const;
    void resetCurrentDownload();

    QNetworkAccessManager *nam_;

    QString vanillaVersion_;
    QString indexId_;
    QString indexUrl_;
    QString indexSha1_;
    qint64  indexSize_ = 0;

    QVector<Asset> queue_;
    int     currentIndex_ = -1;
    qint64  totalBytes_   = 0;
    qint64  doneBytes_    = 0;

    QFile *currentFile_ = nullptr;
    QCryptographicHash *currentHash_ = nullptr;
};

#endif
