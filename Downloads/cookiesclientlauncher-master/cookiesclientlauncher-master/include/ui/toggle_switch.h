#ifndef TOGGLE_SWITCH_H
#define TOGGLE_SWITCH_H

#include <QAbstractButton>
#include <QPropertyAnimation>

class ToggleSwitch : public QAbstractButton {
    Q_OBJECT
    Q_PROPERTY(qreal thumbPos READ thumbPos WRITE setThumbPos)
public:
    explicit ToggleSwitch(QWidget *parent = nullptr);

    QSize sizeHint() const override;

    qreal thumbPos() const { return thumbPos_; }
    void  setThumbPos(qreal v);

protected:
    void paintEvent(QPaintEvent *) override;
    void resizeEvent(QResizeEvent *) override;
    void mouseReleaseEvent(QMouseEvent *) override;
    bool hitButton(const QPoint &) const override { return true; }

private:
    qreal thumbPos_ = 0.0;       // 0..1 normalized
    QPropertyAnimation *anim_;
};

#endif
