var enabled = readConfig("Default", true);

function activeOpacity() {
    return readConfig("ActiveOpacity", 0.85);
}

function inactiveOpacity() {
    return readConfig("InactiveOpacity", 0.75);
}

var savedOpacity = new Map();

function isUsableWindow(window) {
    return window &&
           window.managed &&
           !window.deleted &&
           window.normalWindow;
}

function saveOriginalOpacity(window) {
    var id = window.internalId.toString();

    if (!savedOpacity.has(id)) {
        savedOpacity.set(id, window.opacity);
    }
}

function applyOpacity(window) {
    if (!isUsableWindow(window)) {
        return;
    }

    saveOriginalOpacity(window);

    window.opacity = window.active
        ? activeOpacity()
        : inactiveOpacity();
}

function applyToAll() {
    var windows = workspace.windowList();

    for (var i = 0; i < windows.length; i++) {
        applyOpacity(windows[i]);
    }
}

function restoreAll() {
    var windows = workspace.windowList();

    for (var i = 0; i < windows.length; i++) {
        var window = windows[i];

        if (!window || window.deleted) {
            continue;
        }

        var id = window.internalId.toString();

        if (savedOpacity.has(id)) {
            window.opacity = savedOpacity.get(id);
        }
    }

    savedOpacity.clear();
}

function toggle() {
    enabled = !enabled;

    if (enabled) {
        applyToAll();
    } else {
        restoreAll();
    }
}

if (enabled) {
    applyToAll();
}

workspace.windowAdded.connect(function(window) {
    if (enabled) {
        applyOpacity(window);
    }
});

workspace.windowActivated.connect(function(window) {
    if (!enabled) {
        return;
    }

    applyToAll();
});

options.configChanged.connect(function() {
    if (enabled) {
        applyToAll();
    }
});

registerShortcut(
    "toggleActiveInactiveOpacity",
    "Toggle Active/Inactive Window Opacity",
    "Meta+O",
    toggle
);
