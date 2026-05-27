#ifndef JAVA_RUNTIME_H
#define JAVA_RUNTIME_H

#include <QString>

class JavaRuntime {
public:
    // Resolves the path to javaw.exe (or java on non-Windows).
    // 1. Bundled Zulu 8 JRE (runtime/ next to the exe, or third_party/zulu8* in dev)
    // 2. JAVA_HOME/bin/javaw.exe
    // 3. PATH
    // Returns empty string if no java could be found.
    static QString javawPath();

    // Same but returns the console-attached java.exe — used for the Forge installer
    // so its stdout/stderr can be captured.
    static QString javaPath();
};

#endif
