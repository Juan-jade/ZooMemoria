# ZooMemoria 🦁

Juego de memoria con animales hecho con **Angular 22** (componentes standalone, TypeScript estricto, detección de cambios sin zone.js) y **CSS propio**, sin librerías de UI.

Encuentra las 8 parejas de animales en el menor número de intentos y tiempo. El juego y el formulario de contacto están protegidos por un inicio de sesión simulado.

## Capturas

<!--
Agrega tus capturas en docs/capturas/ y descomenta estas líneas:

![Login](docs/capturas/login.png)
![Juego](docs/capturas/juego.png)
![Contacto](docs/capturas/contacto.png)
-->

> Pendiente: guarda las capturas en `docs/capturas/` (login, juego y contacto).

## Funcionalidades

- **Login**: formulario reactivo con validaciones. `AuthService` simulado (usuario `demo`, contraseña `1234`) que guarda la sesión en `localStorage`. `authGuard` protege `/juego` y `/contacto`, y hay botón de cerrar sesión.
- **Juego de memoria**: cartas con emojis de animales que se voltean y se emparejan, contador de intentos, temporizador, puntos, mensaje de victoria y botón "Reiniciar". Toda la lógica vive en `GameService`.
- **Contacto / feedback**: formulario reactivo (nombre, correo, dificultad, comentario y términos) con validaciones; el botón de envío está deshabilitado mientras el formulario sea inválido y se muestra un mensaje de éxito al enviar.
- **`AppButton`**: botón reutilizable con variantes `primary`, `secondary` y `danger`, estado deshabilitado, `@Input` y `@Output`.
- **Navegación**: rutas `/login`, `/juego`, `/contacto` y comodín (`**`) que redirige; barra de navegación con enlaces.

## Requisitos

- Node.js `^22.22.3`, `^24.15.0` o superior
- npm 10 o superior
- Git

## Instalación

```bash
git clone <url-del-repositorio>
cd ZooMemoria
npm install
```

## Ejecutar

```bash
ng serve
```

Abre <http://localhost:4200> e inicia sesión con `demo` / `1234`.

> Si no tienes Angular CLI global, usa `npx ng serve` o `npm start`.

## Pruebas

```bash
ng test              # modo interactivo (watch)
ng test --watch=false  # una sola ejecución
```

El runner por defecto de Angular es Vitest. Las pruebas siguen el patrón Arrange-Act-Assert y usan mocks/spies para las dependencias.

## Build

```bash
ng build
```

El resultado queda en `dist/ZooMemoria`.

## Estructura

```
src/app/
├── core/
│   ├── guards/      authGuard
│   └── services/    AuthService, GameService
├── features/
│   ├── login/       formulario de acceso
│   ├── game/        tablero del juego de memoria
│   └── contact/     formulario de contacto / feedback
└── shared/
    └── components/  AppButton, Navbar
```

## Flujo de trabajo con Git

- Rama principal: `main` (solo recibe merges).
- Una rama por funcionalidad: `feature/shared-button`, `feature/login`, `feature/game`, `feature/contact`, `feature/navigation`, `feature/tests`, `docs/readme`.
- Commits pequeños con [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/).
