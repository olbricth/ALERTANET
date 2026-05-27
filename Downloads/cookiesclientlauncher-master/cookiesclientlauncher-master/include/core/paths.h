#ifndef PATHS_H
#define PATHS_H

#include <QDir>
#include <QString>

class Paths {
public:
    static QDir launcherDir();   // %APPDATA%/.cookieslauncher
    static QDir gameDir();       // %APPDATA%/.cookiesclient

    static QDir crashLogsDir();  // launcherDir/crash-logs
    static QDir cacheDir();      // launcherDir/cache
    static QDir binDir();        // launcherDir/bin
    static QDir runtimeDir();    // launcherDir/runtime

    static QDir versionsDir();   // gameDir/versions
    static QDir modsDir();       // gameDir/mods
    static QDir librariesDir();  // gameDir/libraries
    static QDir assetsDir();     // gameDir/assets

    // %APPDATA%/.minecraft — the standard Mojang launcher install. We reuse
    // its versions/libraries/assets when present so first-time setup is free
    // for users who already have Minecraft 1.8.9 + Forge installed.
    static QDir   dotMinecraftDir();
    static bool   dotMinecraftHasForge189();
    static QString dotMinecraftForgeProfile();   // e.g. "1.8.9-forge1.8.9-11.15.1.2318-1.8.9"

    // Looks up `rel` (e.g. "versions/1.8.9/1.8.9.json") in .cookiesclient/
    // first, then .minecraft/. Returns empty string if neither has it.
    static QString findInGameSources(const QString &rel);

    static QString modEtagsCacheFile();   // cacheDir/mod-etags.json
    static QString configIniFile();       // launcherDir/config.ini
    static QString forgeInstallerJar();   // binDir/forge-installer.jar

    static QDir bundledRuntimeDir();      // <exeDir>/runtime  (post-build staged)
    static QString bundledForgeInstaller(); // <exeDir>/bin/forge-installer.jar
};

#endif
