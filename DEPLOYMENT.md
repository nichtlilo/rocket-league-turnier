# Deployment Anleitung

## Schnellstart für GitHub Pages

### 1. Repository-Namen anpassen

Öffne `vite.config.js` und ändere den Repository-Namen:

```js
base: process.env.NODE_ENV === 'production' ? '/DEIN-REPO-NAME/' : '/',
```

**Beispiel**: Wenn dein Repository `rocket-league-tournament` heißt:
```js
base: process.env.NODE_ENV === 'production' ? '/rocket-league-tournament/' : '/',
```

### 2. Git Commands

```bash
# Falls noch nicht initialisiert
git init

# Alle Dateien hinzufügen
git add .

# Commit erstellen
git commit -m "Initial commit"

# GitHub Repository hinzufügen (ersetze USERNAME und REPO-NAME)
git remote add origin https://github.com/USERNAME/REPO-NAME.git

# Zum main Branch pushen
git branch -M main
git push -u origin main
```

### 3. GitHub Pages aktivieren

1. Gehe zu deinem Repository → **Settings**
2. Klicke auf **Pages** (links in der Sidebar)
3. Unter **Source** wähle **GitHub Actions**
4. Warte 2-3 Minuten auf das erste Deployment

### 4. Fertig! 🎉

Deine App ist jetzt online unter:
```
https://USERNAME.github.io/REPO-NAME/
```

---

## Alternative: Vercel (No-Code Deployment)

1. Gehe zu [vercel.com](https://vercel.com)
2. Melde dich mit GitHub an
3. Klicke "New Project"
4. Wähle dein Repository
5. Klicke "Deploy"
6. **Keine Base Path Anpassung nötig!**

Die App ist sofort online mit einer automatischen URL.

