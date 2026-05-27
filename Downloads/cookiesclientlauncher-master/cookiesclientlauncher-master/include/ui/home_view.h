#ifndef HOME_VIEW_H
#define HOME_VIEW_H

#include <QWidget>
#include "core/launch_state.h"

class QLabel;
class QGraphicsDropShadowEffect;
class QProgressBar;
class QPushButton;

class HomeView : public QWidget {
    Q_OBJECT
public:
    explicit HomeView(QWidget *parent = nullptr);

    void setState(LaunchState s, const QString &detail = {}, int progressPercent = -1);
    void setRamMB(int mb);

signals:
    void launchClicked();

private:
    QWidget      *pillDot_   = nullptr;
    QLabel       *pillText_  = nullptr;
    QWidget      *pill_      = nullptr;
    QLabel       *title_     = nullptr;
    QLabel       *subtitle_  = nullptr;
    QPushButton  *launchBtn_ = nullptr;
    QGraphicsDropShadowEffect *launchGlow_ = nullptr;
    QProgressBar *progressBar_ = nullptr;
    QLabel       *ramLabel_  = nullptr;
};

#endif
