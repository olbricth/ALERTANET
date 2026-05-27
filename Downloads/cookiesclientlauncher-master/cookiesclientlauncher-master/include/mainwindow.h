#ifndef MAINWINDOW_H
#define MAINWINDOW_H

#include <QMainWindow>
#include <QPoint>

class TitleBar;
class Sidebar;
class HomeView;
class SettingsView;
class LauncherCore;
class QStackedWidget;
class QMouseEvent;

class MainWindow : public QMainWindow {
    Q_OBJECT

public:
    explicit MainWindow(QWidget *parent = nullptr);
    ~MainWindow() override;

protected:
    bool nativeEvent(const QByteArray &eventType, void *message, qintptr *result) override;
    void mousePressEvent(QMouseEvent *event) override;
    void mouseMoveEvent(QMouseEvent *event) override;
    void mouseReleaseEvent(QMouseEvent *event) override;
    void mouseDoubleClickEvent(QMouseEvent *event) override;

private:
    void buildUi();
    void wireCore();

    TitleBar       *titleBar_ = nullptr;
    Sidebar        *sidebar_  = nullptr;
    QStackedWidget *stack_    = nullptr;
    HomeView       *home_     = nullptr;
    SettingsView   *settings_ = nullptr;
    LauncherCore   *core_     = nullptr;

    QPoint dragOffset_;
    bool   dragging_ = false;
};

#endif // MAINWINDOW_H