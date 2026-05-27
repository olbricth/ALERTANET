#ifndef CARD_H
#define CARD_H

#include <QFrame>
#include <QString>

class QHBoxLayout;
class QVBoxLayout;
class QLabel;

class Card : public QFrame {
    Q_OBJECT
public:
    explicit Card(QWidget *parent = nullptr);

    // Adds a row: [icon] title / subtitle ............... right-widget
    // Returns the row container so callers can tweak.
    QWidget *addRow(const QString &title, const QString &subtitle, QWidget *right);

    void addDivider();

    QVBoxLayout *body() { return body_; }

private:
    QVBoxLayout *body_ = nullptr;
};

#endif
