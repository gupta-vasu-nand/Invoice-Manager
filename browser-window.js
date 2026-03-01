const { app, BrowserWindow, dialog } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const kill = require('tree-kill');
const io = require('socket.io-client');

let mainWindow;
let serverProcess;
let socket;

function createWindow() {
    // Create the browser window
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1200,
        minHeight: 700,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        },
        icon: path.join(__dirname, 'icon.ico'),
        show: false,
        frame: true,
        titleBarStyle: 'default'
    });

    // Load the app
    mainWindow.loadURL('http://localhost:3000');

    // Show window when ready
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        
        // Connect to WebSocket
        socket = io('http://localhost:3000');
        
        socket.on('connect', () => {
            console.log('Connected to server');
        });
    });

    // Handle window close
    mainWindow.on('close', async (e) => {
        e.preventDefault();
        
        // Check for unsaved changes
        if (socket && socket.connected) {
            socket.emit('check-unsaved');
            
            // Wait for response
            const unsavedStatus = await new Promise((resolve) => {
                socket.once('unsaved-status', (data) => {
                    resolve(data.hasUnsaved);
                });
                
                // Timeout after 2 seconds
                setTimeout(() => resolve(false), 2000);
            });
            
            if (unsavedStatus) {
                const choice = dialog.showMessageBoxSync(mainWindow, {
                    type: 'warning',
                    buttons: ['Yes, Exit', 'Cancel'],
                    title: 'Unsaved Changes',
                    message: 'You have unsaved changes. Are you sure you want to exit?',
                    detail: 'Any unsaved invoices will be lost.',
                    icon: null
                });
                
                if (choice === 1) { // Cancel
                    return;
                }
            }
        }
        
        // Proceed with shutdown
        shutdown();
    });

    // Handle window closed
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

function shutdown() {
    console.log('Shutting down...');
    
    // Close socket connection
    if (socket) {
        socket.disconnect();
    }
    
    // Kill server process
    if (serverProcess) {
        kill(serverProcess.pid, 'SIGTERM', (err) => {
            if (err) {
                console.error('Error killing server:', err);
            }
            app.quit();
        });
    } else {
        app.quit();
    }
    
    // Force quit after 5 seconds
    setTimeout(() => {
        app.quit();
    }, 5000);
}

// Start the Node.js server
function startServer() {
    serverProcess = spawn('node', ['server.js'], {
        stdio: 'inherit',
        shell: true
    });
    
    serverProcess.on('error', (err) => {
        console.error('Failed to start server:', err);
        dialog.showErrorBox('Server Error', 'Failed to start the server. Please check if port 3000 is available.');
        app.quit();
    });
    
    serverProcess.on('exit', (code) => {
        console.log(`Server process exited with code ${code}`);
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.close();
        }
    });
}

// Electron app events
app.whenReady().then(() => {
    startServer();
    
    // Wait for server to start
    setTimeout(createWindow, 3000);
});

app.on('window-all-closed', () => {
    shutdown();
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    dialog.showErrorBox('Error', 'An unexpected error occurred. The application will now close.');
    shutdown();
});