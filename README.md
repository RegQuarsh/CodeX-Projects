# Standify

Standify is a lightweight standup assistant that helps you:

- Capture daily work updates (work done, blockers, next steps)
- Automatically prepare standup recap notes for quick delivery
- Browse standup history by date
- Configure reminder and recap times for daily prompts

## Run locally

Because this project is pure HTML/CSS/JavaScript, you can run it with any static server.

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Storage model

Data is saved in browser `localStorage` under:

- `standify.entries`
- `standify.schedule`

This keeps Standify simple and easy to extend later with backend storage.
