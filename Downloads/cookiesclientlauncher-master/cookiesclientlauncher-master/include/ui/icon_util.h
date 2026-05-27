#ifndef ICON_UTIL_H
#define ICON_UTIL_H

#include <QColor>
#include <QIcon>
#include <QSize>
#include <QString>

class IconUtil {
public:
    // Loads `path` (an SVG resource), rasterizes at `size`, and replaces every
    // non-transparent pixel's RGB with `color` (alpha preserved).
    static QPixmap recolor(const QString &path, const QColor &color,
                           const QSize &size = QSize(24, 24));

    // Convenience: a QIcon whose Off state is `off`-colored and On state is
    // `on`-colored. QToolButton honors On when checked.
    static QIcon twoState(const QString &path, const QColor &off, const QColor &on,
                          const QSize &size = QSize(24, 24));

    // Single-color icon at the given size.
    static QIcon solid(const QString &path, const QColor &color,
                       const QSize &size = QSize(24, 24));
};

#endif
