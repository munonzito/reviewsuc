# Especificación del Proyecto: Reviews UC

## 1. Descripción General del Proyecto

### Propósito y Problema
El proyecto nace debido a la alta incertidumbre que enfrentan los estudiantes de Ingeniería durante el proceso de inscripción de cursos. Actualmente, la falta de información estructurada respecto a metodologías, requisitos y carga académica real genera estrés estudiantil, sobrecarga académica y un aumento en las tasas de reprobación o abandono de ramos. La información existente se encuentra dispersa en grupos informales y carece de detalles fiables.

### Solución Propuesta
**Reviews UC** es una plataforma web centralizada donde los alumnos podrán dejar comentarios y reseñas respecto a cursos, evaluando dificultad, carga académica y sentimiento de aprendizaje. El objetivo es formalizar el acceso a la información para facilitar una toma de decisiones informada.

### Alcance Inicial (MVP)
* **Cobertura:** Piloto con 5 a 7 cursos de la malla de Ingeniería UC y algunos cursos de formación general (OFG) seleccionados.
* **Funcionalidad Principal:** Sistema de reseñas con evaluaciones cuantitativas y cualitativas.
* **Componente de IA:** Integración de un Chatbot con IA (prototipo funcional) para responder preguntas frecuentes y sugerir asignaturas basándose en datos de la plataforma.
* **Plazos:** El MVP debe estar disponible al final del semestre académico actual.

### Beneficios Esperados
* Reducción de un 20% en la tasa de abandono de cursos en el primer año.
* Aumento del 30% en la satisfacción estudiantil.
* Optimización del tiempo estudiantil (ahorro estimado de ~4.000 horas semestrales totales).

---

## 2. Lista de Requerimientos de Software

### A. Requerimientos Funcionales

#### 6.1 Gestión de Cursos y Reseñas
* **REQ-F-1:** El sistema debe mostrar una lista con los cursos disponibles en la plataforma.
* **REQ-F-2:** El usuario debe poder seleccionar un curso para visualizar su información detallada y las reseñas existentes.
* **REQ-F-3:** Un usuario autenticado debe poder enviar una nueva reseña para un curso.
* **REQ-F-4:** El formulario de reseña debe incluir campos para calificar cuantitativamente la dificultad, la carga académica y la calidad docente, además de un campo de texto para comentarios.
* **REQ-F-5:** El sistema debe validar que todos los campos obligatorios del formulario estén completos antes de permitir su envío.
* **REQ-F-6:** El sistema debe impedir que un mismo usuario publique más de una reseña para el mismo curso.

#### 6.2 Búsqueda y Filtro
* **REQ-F-7:** El sistema debe disponer de una barra de búsqueda que permita encontrar cursos por su nombre o sigla.
* **REQ-F-8:** El sistema debe ofrecer opciones para filtrar los cursos por criterios como profesor, departamento o calificación promedio.

#### 6.3 Autenticación y Gestión de Usuarios
* **REQ-F-9:** El sistema debe solicitar a los usuarios iniciar sesión con su correo institucional (@uc) para poder escribir o valorar reseñas.
* **REQ-F-10:** El sistema debe garantizar que la identidad de los autores de las reseñas se mantenga anónima para los demás estudiantes.
* **REQ-F-11:** La lectura de cursos y reseñas debe estar disponible para cualquier visitante, sin necesidad de autenticación.

#### 6.4 Chatbot de Asistencia con IA
* **REQ-F-12:** El sistema debe integrar una interfaz de chat accesible desde cualquier página de la plataforma.
* **REQ-F-13:** El chatbot debe ser capaz de responder preguntas frecuentes sobre los cursos utilizando la información de las reseñas almacenadas.
* **REQ-F-14:** El chatbot debe poder sugerir asignaturas basándose en criterios simples proporcionados por el usuario en lenguaje natural (ej. "recomiéndame un curso con baja carga académica").

#### 6.5 Sistema de Votación y Reporte
* **REQ-F-15:** Los usuarios autenticados deben poder votar si una reseña les pareció "útil" o "no útil".
* **REQ-F-16:** Los usuarios deben tener la opción de reportar reseñas que consideren inapropiadas, falsas o no constructivas para revisión administrativa.

### B. Requerimientos No Funcionales

* **REQ-NF-01 (Rendimiento):** Las páginas deben tener un tiempo de carga inferior a 3 segundos; las búsquedas deben retornar resultados en menos de 1 segundo.
* **REQ-NF-02 (Usabilidad):** La plataforma debe ser autoexplicativa, permitiendo su uso sin necesidad de tutoriales.
* **REQ-NF-03 (Disponibilidad):** Garantizar la disponibilidad durante periodos de alta demanda (toma de ramos).
* **REQ-NF-04 (Seguridad):** Proteger la información personal y asegurar el anonimato de quienes escriben.
* **REQ-NF-05 (Escalabilidad):** Soportar tráfico concurrente de al menos el 30% de los estudiantes de Ingeniería UC.

### C. Reglas de Negocio
* **RN-01:** Solo los estudiantes con un correo institucional (@uc) validado podrán crear, editar, votar o reportar reseñas.
* **RN-02:** La lista de cursos y profesores se actualizará semestralmente.
* **RN-03:** Todas las reseñas enviadas pasarán por un filtro de moderación (automática o manual) antes de ser publicadas.

### D. Interfaces Externas
* **Web Scraping:** Conexión con el catálogo oficial de cursos de la universidad para obtener la lista de asignaturas.
* **API de IA:** Integración con un proveedor externo para habilitar las funcionalidades del chatbot.
* **Protocolo:** Comunicación cliente-servidor exclusivamente a través de HTTPS.