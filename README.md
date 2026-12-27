# NEON CASINO ROYALE

Офлайн-симулятор казино на виртуальных фишках для Android (WebView). Реальных денег и платежей нет.

## Где код

- Исходники и сборка: ветка [`qa/android-apk-build`](../../tree/qa/android-apk-build) — стандартный Android-проект (Gradle, `app/`, `web`-ассеты, CI `build-android.yml`).
- Описание версии 1.7.4 и исправлений: `README_RU.md` и `QA_REPORT_v174_RU.md` в этой ветке.
- `main` содержит только эту страницу-указатель.

## Сборка

```bash
git switch qa/android-apk-build
gradle assembleDebug
```

APK появится в `app/build/outputs/apk/debug/`. Нужны JDK и Android SDK; готовый APK в репозитории не хранится.

## Что внутри

44 мини-игры, два независимых кошелька, защита от повторной выдачи ставки после падения WebView, CSP, отсутствие разрешения `INTERNET`.
