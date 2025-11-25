# KIFZLDEV SERVER PANEL v4 - Terminal Testing Guide

## ✅ Terminal WebSocket Fully Functional

### Supported Commands
```
Basic:      ls, pwd, whoami, date, echo, cat, head, tail, grep
Git:        git, git clone, git pull, git status, etc
File/Dir:   mkdir, cd
Node/NPM:   node, npm, npm install, npm start
Special:    clear, help
```

## 📝 Testing Steps

### 1. Login
- Username: `admin`
- Password: `server123`
- Expected: Redirect to Dashboard

### 2. Navigate to Terminal Page
- Click "TERMINAL" in sidebar
- XTerm.js terminal should load

### 3. Test Basic Commands
```bash
# List files
ls

# Current directory
pwd

# Check user
whoami

# Show help
help
```

### 4. Test Fzl-bot Repository (Sudah di-clone)
```bash
# List Fzl-bot folder
ls Fzl-bot

# Check repository status
ls -la Fzl-bot

# View package.json
cat Fzl-bot/package.json

# Change to bot directory
cd Fzl-bot
```

### 5. Install Bot Dependencies (via Terminal)
```bash
cd Fzl-bot
npm install
```
- Expected: Dependencies installed from package.json
- Bot needs: node-telegram-bot-api, cheerio, node-fetch, xlsx, vcard-parser

### 6. Run Fzl-bot
```bash
# Start bot
npm start
```

or directly with node:
```bash
node index.js
```

### 7. Check Bot Status
- If bot is running, it should show connection logs
- Terminal output will show bot initialization messages
- **If bot connects successfully = Terminal is fully functional! ✅**

## 🔍 Troubleshooting

### Command Not Found Error
- Verify command is in whitelist
- Check spelling

### Timeout on Long Commands (npm install)
- Timeout increased to 60 seconds for npm/node commands
- Be patient, npm can be slow

### Bot Not Starting
- Check that dependencies are installed
- Verify TOKEN in config.js is set
- Check node_modules directory exists

## 🎯 Success Indicators

Terminal is working correctly when:
1. ✅ Basic commands execute (ls, pwd, whoami)
2. ✅ Git commands work (can clone repos)
3. ✅ NPM install completes successfully
4. ✅ Bot process starts and shows log output
5. ✅ Output displays in real-time via WebSocket

## 📦 Fzl-bot Information

**Repository**: https://github.com/kyhosting/Fzl-bot
**Type**: Telegram Bot - File Converter & Contact Manager
**Version**: 2.1.0
**Language**: JavaScript (Node.js)
**Main File**: index.js
**Start Script**: npm start or node index.js

### Required Environment
- Node.js >= 16.0.0
- npm (for dependency management)
- Telegram Bot API Key (for actual bot operation)

### Dependencies
- node-telegram-bot-api
- cheerio
- node-fetch
- xlsx
- vcard-parser
