cmake_minimum_required(VERSION 4.2)
project(cookiesclientlauncher LANGUAGES CXX RC)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

set(CMAKE_AUTOMOC ON)
set(CMAKE_AUTORCC ON)
set(CMAKE_AUTOUIC ON)
set(CMAKE_AUTOUIC_SEARCH_PATHS ${CMAKE_CURRENT_SOURCE_DIR}/ui)

set(LAUNCHER_VERSION "1.0.44")

if (WIN32)
    set(CMAKE_RC_FLAGS "${CMAKE_RC_FLAGS} --preprocessor=cpp")
endif ()

if (NOT DEFINED CMAKE_PREFIX_PATH AND NOT DEFINED Qt6_DIR)
    foreach (candidate IN ITEMS
            "C:/Qt/6.8.3/mingw_64"
            "C:/Qt/6.9.0/mingw_64"
            "C:/Qt/6.8.3/msvc2022_64"
    )
        if (EXISTS "${candidate}/lib/cmake/Qt6/Qt6Config.cmake")
            list(APPEND CMAKE_PREFIX_PATH "${candidate}")
            message(STATUS "Found Qt at ${candidate}")
            break()
        endif ()
    endforeach ()
endif ()

find_package(Qt6 COMPONENTS
        Core
        Gui
        Widgets
        Network
        REQUIRED)

set(PROJECT_SOURCES
        main.cpp
        src/mainwindow.cpp
        include/mainwindow.h

        src/core/paths.cpp
        include/core/paths.h
        src/core/settings.cpp
        include/core/settings.h
        src/core/system_info.cpp
        include/core/system_info.h
        src/core/java_runtime.cpp
        include/core/java_runtime.h
        include/core/launch_state.h
        src/core/asset_downloader.cpp
        include/core/asset_downloader.h
        src/core/mod_sync.cpp
        include/core/mod_sync.h
        src/core/forge_installer.cpp
        include/core/forge_installer.h
        src/core/crash_logger.cpp
        include/core/crash_logger.h
        src/core/game_launcher.cpp
        include/core/game_launcher.h
        src/core/launcher_core.cpp
        include/core/launcher_core.h

        src/ui/icon_util.cpp
        include/ui/icon_util.h
        src/ui/title_bar.cpp
        include/ui/title_bar.h
        src/ui/sidebar.cpp
        include/ui/sidebar.h
        src/ui/card.cpp
        include/ui/card.h
        src/ui/toggle_switch.cpp
        include/ui/toggle_switch.h
        src/ui/home_view.cpp
        include/ui/home_view.h
        src/ui/settings_view.cpp
        include/ui/settings_view.h

        resources/resources.qrc
)

add_executable(cookiesclientlauncher WIN32 ${PROJECT_SOURCES})

target_compile_definitions(cookiesclientlauncher PRIVATE
        LAUNCHER_VERSION="${LAUNCHER_VERSION}"
        UNICODE
        _UNICODE
)

target_include_directories(cookiesclientlauncher PRIVATE
        ${CMAKE_CURRENT_SOURCE_DIR}/include
)

target_link_libraries(cookiesclientlauncher PRIVATE
        Qt6::Core
        Qt6::Gui
        Qt6::Widgets
        Qt6::Network
)

if (WIN32)
    set(APP_ICON_PATH "${CMAKE_SOURCE_DIR}/resources/app.ico")
    if (EXISTS "${APP_ICON_PATH}")
        file(TO_CMAKE_PATH "${APP_ICON_PATH}" APP_ICON_PATH_RC)
        configure_file(
                "${CMAKE_SOURCE_DIR}/resources/app_icon.rc.in"
                "${CMAKE_BINARY_DIR}/app_icon.rc"
                @ONLY
        )
        target_sources(cookiesclientlauncher PRIVATE "${CMAKE_BINARY_DIR}/app_icon.rc")
    else ()
        message(WARNING "resources/app.ico not found - Windows exe icon will use the default icon")
    endif ()

    get_target_property(_qmake_executable Qt6::qmake IMPORTED_LOCATION)
    get_filename_component(_qt_bin_dir "${_qmake_executable}" DIRECTORY)
    find_program(WINDEPLOYQT_EXECUTABLE windeployqt HINTS "${_qt_bin_dir}")

    if (WINDEPLOYQT_EXECUTABLE)
        add_custom_command(TARGET cookiesclientlauncher POST_BUILD
                COMMAND "${CMAKE_COMMAND}" -E env "PATH=${_qt_bin_dir}"
                        "${WINDEPLOYQT_EXECUTABLE}"
                        --no-translations
                        --no-system-d3d-compiler
                        --no-opengl-sw
                        --no-compiler-runtime
                        "$<TARGET_FILE:cookiesclientlauncher>"
                COMMENT "Deploying Qt runtime via windeployqt"
        )
    else ()
        message(WARNING "windeployqt not found in ${_qt_bin_dir} - Qt DLLs will not be copied next to the exe")
    endif ()

    get_filename_component(_compiler_bin_dir "${CMAKE_CXX_COMPILER}" DIRECTORY)
    foreach (_runtime_dll IN ITEMS libgcc_s_seh-1.dll libstdc++-6.dll libwinpthread-1.dll)
        if (EXISTS "${_compiler_bin_dir}/${_runtime_dll}")
            add_custom_command(TARGET cookiesclientlauncher POST_BUILD
                    COMMAND ${CMAKE_COMMAND} -E copy_if_different
                            "${_compiler_bin_dir}/${_runtime_dll}"
                            "$<TARGET_FILE_DIR:cookiesclientlauncher>/${_runtime_dll}"
                    COMMENT "Staging MinGW runtime DLL ${_runtime_dll}"
            )
        endif ()
    endforeach ()

    if (EXISTS "${CMAKE_SOURCE_DIR}/third_party/forge-installer.jar")
        add_custom_command(TARGET cookiesclientlauncher POST_BUILD
                COMMAND ${CMAKE_COMMAND} -E make_directory
                        "$<TARGET_FILE_DIR:cookiesclientlauncher>/bin"
                COMMAND ${CMAKE_COMMAND} -E copy
                        "${CMAKE_SOURCE_DIR}/third_party/forge-installer.jar"
                        "$<TARGET_FILE_DIR:cookiesclientlauncher>/bin/forge-installer.jar"
                COMMENT "Staging Forge installer jar alongside launcher"
        )
    else ()
        message(STATUS "third_party/forge-installer.jar not present - drop forge-1.8.9-X.Y.Z-installer.jar there")
    endif ()

    file(GLOB _jre_dirs LIST_DIRECTORIES true
            "${CMAKE_SOURCE_DIR}/third_party/jdk8u*-jre"
            "${CMAKE_SOURCE_DIR}/third_party/zulu8*"
            "${CMAKE_SOURCE_DIR}/third_party/liberica-jre-8*")
    set(_jre_dir "")
    foreach (_d IN LISTS _jre_dirs)
        if (IS_DIRECTORY "${_d}" AND EXISTS "${_d}/bin/javaw.exe")
            set(_jre_dir "${_d}")
            break()
        endif ()
    endforeach ()
    if (_jre_dir)
        add_custom_command(TARGET cookiesclientlauncher POST_BUILD
                COMMAND ${CMAKE_COMMAND} -E copy_directory_if_different
                        "${_jre_dir}"
                        "$<TARGET_FILE_DIR:cookiesclientlauncher>/runtime"
                COMMENT "Staging bundled Java 8 JRE under runtime/ from ${_jre_dir}"
        )
    else ()
        message(WARNING "No Java 8 JRE found under third_party/{jdk8u*-jre,zulu8*,liberica-jre-8*} - bundled Java will not be staged and the launcher will fall back to JAVA_HOME/PATH at runtime")
    endif ()

    if (EXISTS "${CMAKE_SOURCE_DIR}/third_party/assets/background.png")
        add_custom_command(TARGET cookiesclientlauncher POST_BUILD
                COMMAND ${CMAKE_COMMAND} -E make_directory
                        "$<TARGET_FILE_DIR:cookiesclientlauncher>/bin/assets"
                COMMAND ${CMAKE_COMMAND} -E copy
                        "${CMAKE_SOURCE_DIR}/third_party/assets/background.png"
                        "$<TARGET_FILE_DIR:cookiesclientlauncher>/bin/assets/background.png"
                COMMENT "Staging custom client main menu background asset"
        )
    endif ()

    find_program(ISCC_EXECUTABLE
            NAMES ISCC.exe ISCC
            PATHS
                "C:/Program Files (x86)/Inno Setup 6"
                "C:/Program Files/Inno Setup 6"
                "$ENV{LOCALAPPDATA}/Programs/Inno Setup 6"
    )

    if (ISCC_EXECUTABLE)
        file(TO_NATIVE_PATH "${CMAKE_BINARY_DIR}" INSTALLER_BUILD_DIR)
        file(TO_NATIVE_PATH "${CMAKE_BINARY_DIR}/installer-output" INSTALLER_OUTPUT_DIR)
        file(TO_NATIVE_PATH "${CMAKE_SOURCE_DIR}/installer/cookiesclientlauncher.iss" INSTALLER_SCRIPT)

        add_custom_target(installer
                COMMAND "${ISCC_EXECUTABLE}"
                        "/DProjectDir=${CMAKE_SOURCE_DIR}"
                        "/DAppVersion=${LAUNCHER_VERSION}"
                        "/DBuildDir=${INSTALLER_BUILD_DIR}"
                        "/DOutputDir=${INSTALLER_OUTPUT_DIR}"
                        "${INSTALLER_SCRIPT}"
                DEPENDS cookiesclientlauncher
                COMMENT "Building Cookies Client Launcher installer"
        )
    else ()
        message(STATUS "Inno Setup ISCC.exe not found - install Inno Setup 6 to enable the 'installer' target")
    endif ()
endif ()