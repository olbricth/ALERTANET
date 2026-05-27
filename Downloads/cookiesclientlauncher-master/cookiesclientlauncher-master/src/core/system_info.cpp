#include "core/system_info.h"

#ifdef _WIN32
#include <windows.h>
#endif

int SystemInfo::totalRamMB() {
#ifdef _WIN32
    MEMORYSTATUSEX status{};
    status.dwLength = sizeof(status);
    if (GlobalMemoryStatusEx(&status)) {
        return static_cast<int>(status.ullTotalPhys / (1024ull * 1024ull));
    }
#endif
    return 8192;
}
