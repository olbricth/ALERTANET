#ifndef SYSTEM_INFO_H
#define SYSTEM_INFO_H

#include <cstdint>

class SystemInfo {
public:
    // Total physical RAM in megabytes. Falls back to 8192 if detection fails.
    static int totalRamMB();
};

#endif
