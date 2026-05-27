#ifndef SIDEBAR_H
#define SIDEBAR_H

#include <QWidget>

class QButtonGroup;
class QToolButton;

class Sidebar : public QWidget {
    Q_OBJECT
public:
    enum View { Home = 0, Settings = 1, Account = 2 };

    explicit Sidebar(QWidget *parent = nullptr);

    void setActiveView(View v);

signals:
    void viewChanged(int index);
    void discordClicked();
    void shopClicked();

private:
    QButtonGroup *group_ = nullptr;
};

#endif
