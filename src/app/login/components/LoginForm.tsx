"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Checkbox, Input } from "@/components";
import { loginContent } from "@/data/login";
import styles from "../login.module.css";

export function LoginForm() {
  const router = useRouter();
  const [usuario, setUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [recordar, setRecordar] = useState(false);
  const [errors, setErrors] = useState<{ usuario?: string; contrasena?: string }>({});

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: { usuario?: string; contrasena?: string } = {};
    if (!usuario.trim()) nextErrors.usuario = "Ingresa tu nombre de usuario.";
    if (!contrasena.trim()) nextErrors.contrasena = "Ingresa tu contraseña.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    if (recordar) {
      localStorage.setItem("mayor_alcance_user", usuario.trim());
    } else {
      localStorage.removeItem("mayor_alcance_user");
    }
    router.push(loginContent.redireccion);
  };

  return (
    <section className={styles.formPanel}>
      <div className={styles.formContainer}>
        <div className={styles.brand}>
          <div className={styles.logoCircle}>{loginContent.marca.iniciales}</div>
          <span className={styles.brandName}>{loginContent.marca.nombre}</span>
        </div>

        <div className={styles.greeting}>
          <h1 className={styles.title}>{loginContent.titulo}</h1>
          <p className={styles.subtitle}>{loginContent.subtitulo}</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <Input
            label={loginContent.campos.usuario.label}
            placeholder={loginContent.campos.usuario.placeholder}
            maxLength={50}
            value={usuario}
            onChange={(e) => {
              setUsuario(e.target.value);
              if (errors.usuario) setErrors((prev) => ({ ...prev, usuario: undefined }));
            }}
            error={errors.usuario}
            autoComplete="username"
            required
          />

          <Input
            label={loginContent.campos.contrasena.label}
            placeholder={loginContent.campos.contrasena.placeholder}
            type="password"
            maxLength={128}
            value={contrasena}
            onChange={(e) => {
              setContrasena(e.target.value);
              if (errors.contrasena) setErrors((prev) => ({ ...prev, contrasena: undefined }));
            }}
            error={errors.contrasena}
            autoComplete="current-password"
            required
          />

          <Checkbox
            label={loginContent.campos.recordar}
            checked={recordar}
            onChange={(e) => setRecordar(e.target.checked)}
          />

          <Button type="submit" variant="primary" fullWidth className={styles.submitBtn}>
            {loginContent.botonIngresar}
          </Button>
        </form>

        <p className={styles.footer}>{loginContent.pie}</p>
      </div>
    </section>
  );
}
