
const { app, BrowserWindow } = require('electron');
const path = require('path');

function crearVentana() {

    const ventana = new BrowserWindow({

        width: 1200,
        height: 750,

        webPreferences: {

            preload: path.join(__dirname, 'preload.js'),

            contextIsolation: true,

            nodeIntegration: false

        }

    });

    ventana.loadFile(
        path.join(__dirname, '../frontend/pages/index.html')
    );

}

app.whenReady().then(() => {

    crearVentana();

});

app.on('window-all-closed', () => {

    if (process.platform !== 'darwin') {

        app.quit();

    }

});
