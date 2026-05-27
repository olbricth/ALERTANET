#include "ui/toggle_switch.h"

#include <QMouseEvent>
#include <QPainter>
#include <QPainterPath>

ToggleSwitch::ToggleSwitch(QWidget *parent)
    : QAbstractButton(parent),
      anim_(new QPropertyAnimation(this, "thumbPos", this)) {
    setCheckable(true);
    setCursor(Qt::PointingHandCursor);
    setFixedSize(sizeHint());
    anim_->setDuration(140);
    anim_->setEasingCurve(QEasingCurve::OutCubic);
    connect(this, &QAbstractButton::toggled, this, [this](bool on) {
        anim_->stop();
        anim_->setStartValue(thumbPos_);
        anim_->setEndValue(on ? 1.0 : 0.0);
        anim_->start();
    });
}

QSize ToggleSwitch::sizeHint() const { return { 40, 22 }; }

void ToggleSwitch::setThumbPos(qreal v) { thumbPos_ = v; update(); }

void ToggleSwitch::resizeEvent(QResizeEvent *) {
    thumbPos_ = isChecked() ? 1.0 : 0.0;
}

void ToggleSwitch::mouseReleaseEvent(QMouseEvent *e) {
    if (e->button() == Qt::LeftButton) toggle();
}

void ToggleSwitch::paintEvent(QPaintEvent *) {
    QPainter p(this);
    p.setRenderHint(QPainter::Antialiasing);

    const QRectF r = rect().adjusted(0, 0, -1, -1);
    const qreal radius = r.height() / 2.0;

    // Track
    const QColor offTrack(31, 38, 48);
    const QColor onTrack(31, 184, 224);
    QColor trackColor = offTrack;
    trackColor.setRedF  (offTrack.redF()   + (onTrack.redF()   - offTrack.redF())   * thumbPos_);
    trackColor.setGreenF(offTrack.greenF() + (onTrack.greenF() - offTrack.greenF()) * thumbPos_);
    trackColor.setBlueF (offTrack.blueF()  + (onTrack.blueF()  - offTrack.blueF())  * thumbPos_);

    QPainterPath path;
    path.addRoundedRect(r, radius, radius);
    p.fillPath(path, trackColor);

    // Thumb
    const qreal pad = 3.0;
    const qreal thumbDiam = r.height() - 2 * pad;
    const qreal travel = r.width() - thumbDiam - 2 * pad;
    const qreal tx = pad + thumbPos_ * travel;
    const QRectF thumbRect(tx, pad, thumbDiam, thumbDiam);

    p.setPen(Qt::NoPen);
    p.setBrush(QColor(230, 237, 243));
    p.drawEllipse(thumbRect);
}
