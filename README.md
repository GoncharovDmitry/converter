# Конвертер валют для Android

Учебное приложение на Java. Пользователь вводит сумму и выбирает пару из RUB, USD, EUR и BTC. Приложение запрашивает курс через Volley и умножает его на введённую сумму.

## Локальная настройка

1. Откройте проект в Android Studio. В проекте используются Android SDK 28, Android Gradle Plugin 3.3.2 и Gradle 4.10.1.
2. Добавьте в корневой `local.properties` строку `CURRENCY_API_KEY=...`, заменив многоточие своим ключом Currency Converter API. Сохраните существующую настройку `sdk.dir`.
3. Синхронизируйте проект с Gradle и пересоберите приложение. Для следующей смены ключа также нужна пересборка.

Без ключа приложение покажет подсказку при попытке конвертации и не отправит запрос. Файл `local.properties` исключён из Git. При сборке ключ попадёт в `BuildConfig`, поэтому не распространяйте APK с личным ключом.

Для получения курса нужен доступ к старому API v6 на `free.currencyconverterapi.com`. Доступность этого сервиса и старых зависимостей может влиять на запуск.

## Код

- [MainActivity.java](app/src/main/java/com/example/converter/MainActivity.java) — запрос курса и расчёт результата.
- [app/build.gradle](app/build.gradle) — настройки сборки и чтение ключа.
- [Макет экрана](app/src/main/res/layout/activity_main.xml) и [альбомная версия](app/src/main/res/layout-land/activity_main.xml).
