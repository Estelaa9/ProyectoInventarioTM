import { env } from "./config/env.js";
import { crearApp } from "./app.js";

crearApp().listen(env.puerto, () => {
  console.log(`API escuchando en http://localhost:${env.puerto}`);
});
