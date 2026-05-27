#include <QApplication>
#include <QFile>
#include <QFontDatabase>
#include <QDir>
#include <QIcon>
#include "mainwindow.h"

namespace {
    void loadEmbeddedFont(const QString &resourcePath) {
        if (!QFile::exists(resourcePath)) return;
        QFontDatabase::addApplicationFont(resourcePath);
    }

    void loadStyleSheet(QApplication &app) {
        QFile qss(":/style.qss");
        if (qss.open(QFile::ReadOnly | QFile::Text)) {
            app.setStyleSheet(QString::fromUtf8(qss.readAll()));
        }
    }
}

int main(int argc, char *argv[]) {
    QApplication::setHighDpiScaleFactorRoundingPolicy(Qt::HighDpiScaleFactorRoundingPolicy::PassThrough);
    QApplication app(argc, argv);
    QApplication::setApplicationName("Cookies Client Launcher");
    QApplication::setOrganizationName("Cookies");
    QApplication::setApplicationVersion(LAUNCHER_VERSION);
    QApplication::setWindowIcon(QIcon(":/img.png"));

    loadEmbeddedFont(":/fonts/Inter-Regular.ttf");
    loadEmbeddedFont(":/fonts/Inter-Medium.ttf");
    loadEmbeddedFont(":/fonts/Inter-Bold.ttf");
    loadEmbeddedFont(":/fonts/JetBrainsMono-Regular.ttf");

    loadStyleSheet(app);

    MainWindow w;
    w.setWindowIcon(QIcon(":/img.png"));
    w.show();
    return QApplication::exec();
}
