#include "ui/icon_util.h"

#include <QPainter>
#include <QPixmap>

QPixmap IconUtil::recolor(const QString &path, const QColor &color, const QSize &size) {
    // Rasterize the SVG via QIcon (Qt's SVG image plugin handles the parse).
    QPixmap base = QIcon(path).pixmap(size);
    if (base.isNull()) return base;

    QPixmap result(base.size());
    result.fill(Qt::transparent);

    QPainter p(&result);
    p.setRenderHint(QPainter::Antialiasing, true);
    p.setRenderHint(QPainter::SmoothPixmapTransform, true);
    p.drawPixmap(0, 0, base);
    p.setCompositionMode(QPainter::CompositionMode_SourceIn);
    p.fillRect(result.rect(), color);
    p.end();
    return result;
}

QIcon IconUtil::twoState(const QString &path, const QColor &off, const QColor &on, const QSize &size) {
    QIcon icon;
    icon.addPixmap(recolor(path, off, size), QIcon::Normal, QIcon::Off);
    icon.addPixmap(recolor(path, on,  size), QIcon::Normal, QIcon::On);
    return icon;
}

QIcon IconUtil::solid(const QString &path, const QColor &color, const QSize &size) {
    QIcon icon;
    icon.addPixmap(recolor(path, color, size));
    return icon;
}
