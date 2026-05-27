#ifndef TITLE_BAR_H
#define TITLE_BAR_H

#include <QWidget>

class QToolButton;

class TitleBar : public QWidget {
    Q_OBJECT
public:
    explicit TitleBar(QWidget *parent = nullptr);

    void setMaximized(bool max);

signals:
    void minimizeRequested();
    void maximizeToggleRequested();
    void closeRequested();

protected:
    // Returns true when the user clicked an empty (non-button) area —
    // MainWindow uses this to start a window drag.
    bool isOverDraggableArea(const QPoint &localPos) const;

private:
    QToolButton *minBtn_  = nullptr;
    QToolButton *maxBtn_  = nullptr;
    QToolButton *closeBtn_= nullptr;

    friend class MainWindow;
};

#endif
