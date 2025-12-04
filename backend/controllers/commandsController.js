const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'commands.json');

function ensureDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify({ commands: [] }, null, 2));
}

function readData() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeData(data) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

class CommandsController {
  // Create a command for a device
  static createCommand(req, res) {
    try {
      const { deviceId, action, params } = req.body;
      if (!deviceId || !action) return res.status(400).json({ success: false, error: 'deviceId and action required' });

      const data = readData();
      const id = Date.now().toString();
      const cmd = {
        id,
        deviceId,
        action,
        params: params || {},
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      data.commands.push(cmd);
      writeData(data);

      res.json({ success: true, data: cmd });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Erro ao criar comando', message: error.message });
    }
  }

  // Get pending commands for a device
  static getPending(req, res) {
    try {
      const deviceId = req.params.deviceId;
      const data = readData();
      const pending = data.commands.filter(c => c.deviceId === deviceId && c.status === 'pending');
      res.json({ success: true, data: pending });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Erro ao obter comandos', message: error.message });
    }
  }

  // Post result of a command (device reports back)
  static postResult(req, res) {
    try {
      const id = req.params.id;
      const { success, result } = req.body;
      const data = readData();
      const idx = data.commands.findIndex(c => c.id === id);
      if (idx === -1) return res.status(404).json({ success: false, error: 'Comando não encontrado' });
      data.commands[idx].status = success ? 'done' : 'failed';
      data.commands[idx].result = result;
      data.commands[idx].completedAt = new Date().toISOString();
      writeData(data);
      res.json({ success: true, data: data.commands[idx] });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Erro ao postar resultado', message: error.message });
    }
  }
}

module.exports = CommandsController;
