#include "mainwindow.h"

#include "ui/title_bar.h"
#include "ui/sidebar.h"
#include "ui/home_view.h"
#include "ui/settings_view.h"
#include "core/launcher_core.h"
#include "core/settings.h"

#include <QApplication>
#include <QDesktopServices>
#include <QFrame>
#include <QHBoxLayout>
#include <QMessageBox>
#include <QDebug>
#include <QMouseEvent>
#include <QStackedWidget>
#include <QUrl>
#include <QVBoxLayout>

#ifdef _WIN32
#include <windows.h>
#include <windowsx.h>
#endif

namespace {
    QString displayLabel(QString label) {
        label = label.trimmed();
        if (label.compare(QStringLiteral("orbitclient"), Qt::CaseInsensitive) == 0) {
            return QStringLiteral("Orbit Client");
        }
        if (label.compare(QStringLiteral("optifine"), Qt::CaseInsensitive) == 0) {
            return QStringLiteral("OptiFine");
        }
        label.replace(QLatin1Char('_'), QLatin1Char(' '));
        label.replace(QLatin1Char('-'), QLatin1Char(' '));
        return label;
    }

    QString progressDetail(LaunchState state, int pct, const QString &label) {
        const int clamped = qBound(0, pct, 100);
        const QString name = displayLabel(label);

        if (state == LaunchState::CheckingMods) {
            return name.isEmpty() ? QStringLiteral("%1%").arg(clamped) : name;
        }
        if (state == LaunchState::DownloadingMods && !name.isEmpty()) {
            return QStringLiteral("%1 %2%").arg(name).arg(clamped);
        }
        return QStringLiteral("%1%").arg(clamped);
    }
}

MainWindow::MainWindow(QWidget *parent) : QMainWindow(parent) {
    setWindowTitle("Cookies Client Launcher");
    setWindowFlags(Qt::Window | Qt::FramelessWindowHint);
    setAttribute(Qt::WA_TranslucentBackground, false);
    resize(1130, 650);
    setMinimumSize(960, 560);

    core_ = new LauncherCore(this);

    buildUi();
    wireCore();
}

MainWindow::~MainWindow() = default;

void MainWindow::buildUi() {
    auto *root = new QFrame(this);
    root->setObjectName("RootFrame");
    setCentralWidget(root);

    auto *rootLayout = new QVBoxLayout(root);
    rootLayout->setContentsMargins(0, 0, 0, 0);
    rootLayout->setSpacing(0);

    titleBar_ = new TitleBar(root);
    rootLayout->addWidget(titleBar_);

    auto *bodyRow = new QHBoxLayout();
    bodyRow->setContentsMargins(0, 0, 0, 0);
    bodyRow->setSpacing(0);

    sidebar_ = new Sidebar(root);
    bodyRow->addWidget(sidebar_);

    stack_ = new QStackedWidget(root);
    home_     = new HomeView(stack_);
    settings_ = new SettingsView(core_->settings(), stack_);
    stack_->addWidget(home_);
    stack_->addWidget(settings_);
    stack_->addWidget(new QWidget(stack_));  // Account placeholder
    bodyRow->addWidget(stack_, 1);

    rootLayout->addLayout(bodyRow, 1);

    home_->setRamMB(core_->settings()->ramMB());
}

void MainWindow::wireCore() {
    connect(titleBar_, &TitleBar::minimizeRequested, this, &QWidget::showMinimized);
    connect(titleBar_, &TitleBar::maximizeToggleRequested, this, [this]() {
        if (isMaximized()) { showNormal(); titleBar_->setMaximized(false); }
        else               { showMaximized(); titleBar_->setMaximized(true); }
    });
    connect(titleBar_, &TitleBar::closeRequested, this, &QWidget::close);

    connect(sidebar_, &Sidebar::viewChanged, stack_, &QStackedWidget::setCurrentIndex);
    connect(sidebar_, &Sidebar::discordClicked, this, []() {
        QDesktopServices::openUrl(QUrl("https://discord.gg/C2erQtVPGc"));
    });
    connect(sidebar_, &Sidebar::shopClicked, this, []() {
        QDesktopServices::openUrl(QUrl("https://discord.gg/C2erQtVPGc"));
    });

    connect(home_, &HomeView::launchClicked, core_, &LauncherCore::launch);

    connect(settings_, &SettingsView::ramChanged, this, [this](int mb) {
        home_->setRamMB(mb);
    });

    connect(core_, &LauncherCore::stateChanged, home_, [this](LaunchState s) {
        home_->setState(s);
    });
    connect(core_, &LauncherCore::progress, home_, [this](int pct, const QString &label) {
        home_->setState(core_->state(), progressDetail(core_->state(), pct, label), pct);
    });
    connect(core_, &LauncherCore::message, this, [this](const QString &text, bool isError) {
        if (isError) {
            qWarning().noquote() << "[launcher]" << text;
            QMessageBox::warning(this, "Cookies Client Launcher", text);
        } else {
            qInfo().noquote() << "[launcher]" << text;
        }
    });
    connect(core_, &LauncherCore::requestQuit, qApp, &QApplication::quit);
}

// ---- Frameless window drag/resize ----

void MainWindow::mousePressEvent(QMouseEvent *event) {
    if (event->button() == Qt::LeftButton && titleBar_) {
        const QPoint local = titleBar_->mapFrom(this, event->position().toPoint());
        if (titleBar_->rect().contains(local) && titleBar_->isOverDraggableArea(local)) {
            dragging_ = true;
            dragOffset_ = event->globalPosition().toPoint() - frameGeometry().topLeft();
            event->accept();
            return;
        }
    }
    QMainWindow::mousePressEvent(event);
}

void MainWindow::mouseMoveEvent(QMouseEvent *event) {
    if (dragging_ && (event->buttons() & Qt::LeftButton)) {
        if (isMaximized()) {
            showNormal();
            titleBar_->setMaximized(false);
        }
        move(event->globalPosition().toPoint() - dragOffset_);
        event->accept();
        return;
    }
    QMainWindow::mouseMoveEvent(event);
}

void MainWindow::mouseReleaseEvent(QMouseEvent *event) {
    dragging_ = false;
    QMainWindow::mouseReleaseEvent(event);
}

void MainWindow::mouseDoubleClickEvent(QMouseEvent *event) {
    if (event->button() == Qt::LeftButton && titleBar_) {
        const QPoint local = titleBar_->mapFrom(this, event->position().toPoint());
        if (titleBar_->rect().contains(local) && titleBar_->isOverDraggableArea(local)) {
            if (isMaximized()) { showNormal(); titleBar_->setMaximized(false); }
            else               { showMaximized(); titleBar_->setMaximized(true); }
            return;
        }
    }
    QMainWindow::mouseDoubleClickEvent(event);
}

bool MainWindow::nativeEvent(const QByteArray &eventType, void *message, qintptr *result) {
#ifdef _WIN32
    if (eventType == "windows_generic_MSG") {
        MSG *msg = static_cast<MSG *>(message);
        if (msg->message == WM_NCHITTEST) {
            const int border = 6;
            const POINT pt{ GET_X_LPARAM(msg->lParam), GET_Y_LPARAM(msg->lParam) };
            RECT rc;
            GetWindowRect(msg->hwnd, &rc);
            const int x = pt.x - rc.left;
            const int y = pt.y - rc.top;
            const int w = rc.right - rc.left;
            const int h = rc.bottom - rc.top;
            const bool left   = x < border;
            const bool right  = x > w - border;
            const bool top    = y < border;
            const bool bottom = y > h - border;
            if (top && left)    { *result = HTTOPLEFT;     return true; }
            if (top && right)   { *result = HTTOPRIGHT;    return true; }
            if (bottom && left) { *result = HTBOTTOMLEFT;  return true; }
            if (bottom && right){ *result = HTBOTTOMRIGHT; return true; }
            if (left)           { *result = HTLEFT;        return true; }
            if (right)          { *result = HTRIGHT;       return true; }
            if (top)            { *result = HTTOP;         return true; }
            if (bottom)         { *result = HTBOTTOM;      return true; }
        }
    }
#endif
    return QMainWindow::nativeEvent(eventType, message, result);
}
