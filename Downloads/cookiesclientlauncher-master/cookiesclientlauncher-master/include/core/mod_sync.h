#ifndef MOD_SYNC_H
#define MOD_SYNC_H

#include <QHash>
#include <QObject>
#include <QString>
#include <QVector>

class QNetworkAccessManager;
class QNetworkReply;
class QFile;
class QCryptographicHash;

class ModSync : public QObject {
    Q_OBJECT
public:
    struct ModSpec {
        QString id;        // "orbitclient"
        QString url;       // full URL on the backend
        QString filename;  // ".orbitclient.jar"
    };

    explicit ModSync(QObject *parent = nullptr);
    ~ModSync() override;

    // Default set of mods (orbitclient + optifine).
    static QVector<ModSpec> defaultMods();

    // Begin syncing. Emits progress/finished/failed.
    void start(const QVector<ModSpec> &mods);

signals:
    void started();
    void checking(const QString &id);
    void downloading(const QString &id);
    void progress(int percent, const QString &label);   // 0..100, optional label
    void finished();
    void failed(const QString &message);

private:
    struct CacheEntry {
        QString etag;
        QString lastModified;
        QString sha256;
        qint64  size = 0;
    };

    QHash<QString, CacheEntry> loadCache() const;
    void saveCache(const QHash<QString, CacheEntry> &cache) const;

    void syncNext();
    void handleReply(QNetworkReply *reply);

    QNetworkAccessManager *nam_;
    QVector<ModSpec> queue_;
    int  currentIndex_ = -1;
    QHash<QString, CacheEntry> cache_;
    QFile *currentFile_ = nullptr;
    QCryptographicHash *currentHash_ = nullptr;
    bool downloadingAnnounced_ = false;
};

#endif
