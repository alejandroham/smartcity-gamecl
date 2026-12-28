# PRD v3.0
# Plataforma Nacional de Inteligencia Territorial y Resiliencia Urbana

**Documento maestro de producto y especificación funcional y técnica**

- Versión: 3.0
- Fecha: 20 de noviembre de 2026
- Alcance inicial: San Pedro de la Paz, Región del Biobío, Chile
- Proyección: cobertura nacional
- Modelo: plataforma digital independiente, gratuita para la ciudadanía y con servicios institucionales y de colaboración.
- Estado: definición conceptual y funcional consolidada.

---

# 1. VISIÓN GENERAL DEL PRODUCTO

## 1.1. Descripción

Desarrollar una plataforma digital nacional que conecte ciudadanía, inteligencia artificial, información pública, movilidad, gestión de emergencias, infraestructura urbana e instituciones.

Su propósito es proteger a las personas, mejorar el conocimiento de las ciudades, facilitar la prevención de riesgos y contribuir a una gestión territorial basada en datos verificables.

La plataforma funcionará como un ecosistema de inteligencia urbana y protección ciudadana, permitiendo que las personas consulten información, reporten problemas, participen en iniciativas comunitarias y reciban asistencia contextualizada.

La solución incorporará un agente de inteligencia artificial capaz de consultar fuentes de información autorizadas, interpretar preguntas, relacionar datos territoriales y presentar respuestas comprensibles, con identificación de fuentes, vigencia y limitaciones.

## 1.2. Visión a largo plazo

Construir una infraestructura digital de conocimiento territorial que pueda operar en distintas comunas y regiones de Chile.

El sistema deberá facilitar la colaboración entre:

- Ciudadanos.
- Municipios.
- Organismos públicos.
- Servicios de emergencia.
- Instituciones académicas.
- Empresas de transporte.
- Organizaciones sociales.
- Fundaciones.
- Empresas patrocinadoras.
- Profesionales y analistas especializados.

La plataforma debe mantener su independencia, incluso cuando establezca convenios o alianzas con instituciones públicas y privadas.

## 1.3. Propósito

Pasar de una gestión urbana principalmente reactiva a un modelo de prevención, conocimiento compartido, análisis territorial y mejora continua.

La plataforma no pretende reemplazar los organismos oficiales, sino complementar su trabajo mediante información organizada, participación ciudadana y herramientas de análisis.

---

# 2. PRINCIPIOS FUNDAMENTALES

El producto estará gobernado por cuatro principios principales.

## 2.1. Protección de las personas

- Protección de datos personales.
- Identidad ciudadana privada.
- Información confiable y trazable.
- Asistencia durante emergencias.
- Accesibilidad digital.
- Seguridad de la información.
- Privacidad desde el diseño.

## 2.2. Protección de la ciudad

- Prevención de riesgos.
- Conocimiento de infraestructura urbana.
- Identificación de problemas recurrentes.
- Gestión de espacios públicos.
- Movilidad y accesibilidad.
- Resiliencia territorial.
- Análisis de necesidades de mantenimiento e inversión.

## 2.3. Prioridad nacional

- Diseño orientado a Chile.
- Escalabilidad territorial.
- Integración de fuentes nacionales.
- Interoperabilidad.
- Estándares abiertos cuando sea posible.
- Disponibilidad de información útil para diferentes regiones.
- Adaptación a las características de cada territorio.

## 2.4. Neutralidad y transparencia

- Independencia tecnológica e institucional.
- Trazabilidad de cambios y operaciones.
- Fuentes de información identificables.
- Ausencia de manipulación comercial de reportes.
- Separación entre patrocinio y decisiones técnicas.
- Reglas públicas para recompensas y participación.

---

# 3. MODELO GENERAL DEL PRODUCTO

La plataforma estará organizada en nueve grandes módulos funcionales.

1. Citizen Platform: experiencia ciudadana, cuentas y participación.
2. Civic Intelligence: reportes, análisis y validación colaborativa.
3. Emergency Intelligence: información y asistencia ante emergencias.
4. Mobility Intelligence: transporte público y movilidad.
5. Smart City Data Hub: integración y normalización de fuentes externas.
6. AI Urban Agent: agente de inteligencia territorial.
7. Infrastructure Analytics: análisis de infraestructura y necesidades urbanas.
8. Civic Management: gestión institucional y municipal.
9. Civic Impact & Gamification: participación, misiones, temporadas, patrocinadores e impacto.

Estos módulos compartirán una arquitectura tecnológica y un modelo de datos común, manteniendo separados los permisos y la información sensible.

---

# 4. ALCANCE GEOGRÁFICO Y ESCALABILIDAD

## 4.1. Piloto inicial

San Pedro de la Paz, Región del Biobío.

La primera implementación permitirá evaluar:

- Calidad de los reportes.
- Participación ciudadana.
- Precisión de geolocalización.
- Clasificación mediante IA.
- Disponibilidad de fuentes externas.
- Utilidad de la información territorial.
- Experiencia de usuario.
- Rendimiento de la plataforma.

## 4.2. Expansión

El sistema deberá estar preparado para incorporar:

- Comunas.
- Provincias.
- Regiones.
- Servicios públicos.
- Instituciones nacionales.
- Organizaciones territoriales.

La arquitectura no debe depender de una comuna específica ni utilizar identificadores territoriales difíciles de extender.

## 4.3. Modelo territorial

Jerarquía propuesta:

País → Región → Provincia → Comuna → Sector → Ubicación geográfica.

La base de datos utilizará PostgreSQL y PostGIS para gestionar información geoespacial.

---

# 5. EXPERIENCIA CIUDADANA

## 5.1. Aplicación

La solución será una Web App progresiva (PWA), Mobile First, adaptable a computadores, tabletas y teléfonos.

Debe permitir:

- Registro y autenticación.
- Perfil ciudadano.
- Consulta de mapas.
- Reportes urbanos.
- Consulta de información pública.
- Acceso a emergencias.
- Consulta de transporte.
- Interacción con el agente de IA.
- Participación en misiones.
- Historial de contribuciones.
- Gestión de avatar e inventario.

## 5.2. Identidad ciudadana

Cada persona tendrá una cuenta individual.

La plataforma deberá prevenir duplicidades mediante mecanismos de verificación proporcionales al riesgo y finalidad del servicio.

No se exigirá necesariamente el RUT para utilizar todas las funciones. La identificación fuerte se reservará para operaciones que la justifiquen legal y técnicamente.

La identidad privada estará separada del perfil público.

El perfil público utilizará:

- Alias.
- Avatar.
- Nivel.
- Logros.
- Historial público autorizado.
- Contribuciones verificadas.

No se expondrán públicamente nombres legales, RUT, correos electrónicos ni otros datos personales.

---

# 6. SMART CITY DATA HUB: CENTRO DE INTEGRACIÓN DE INFORMACIÓN

## 6.1. Objetivo

Crear un repositorio centralizado de información territorial que permita consultar, normalizar, relacionar y analizar datos de múltiples fuentes.

El sistema no pretende copiar indiscriminadamente toda la información externa. Debe mantener referencias, metadatos, condiciones de uso, fecha de actualización y procedencia.

## 6.2. Tipos de información

### Información territorial

- Regiones y comunas.
- Calles y vías.
- Barrios y sectores.
- Espacios públicos.
- Instalaciones de servicios.
- Infraestructura urbana.
- Zonas de interés territorial.

### Información meteorológica

- Temperatura.
- Precipitaciones.
- Viento.
- Humedad.
- Alertas meteorológicas.
- Pronósticos.
- Condiciones ambientales.

### Información de emergencias

- Alertas oficiales.
- Amenazas naturales.
- Zonas de evacuación.
- Puntos de encuentro.
- Centros de salud.
- Albergues.
- Servicios de emergencia.
- Cortes de caminos.
- Información de afectación territorial.

### Información de transporte

- Paraderos.
- Recorridos.
- Horarios.
- Frecuencias.
- Estaciones.
- Interrupciones.
- Desvíos.
- Servicios disponibles.

### Información de servicios públicos

- Centros de salud.
- Establecimientos educacionales.
- Bomberos.
- Carabineros.
- Servicios municipales.
- Puntos de atención ciudadana.
- Servicios de infraestructura.

## 6.3. Metadatos obligatorios

Toda fuente externa deberá registrar:

- Nombre de la fuente.
- Organismo responsable.
- URL o referencia.
- Tipo de información.
- Formato.
- Fecha de publicación.
- Fecha de última consulta.
- Frecuencia de actualización.
- Licencia y condiciones de utilización.
- Cobertura territorial.
- Estado de disponibilidad.
- Nivel de confianza y limitaciones conocidas.

## 6.4. Gestión de fuentes

Cada integración tendrá estados:

- Descubierta.
- En evaluación.
- Aprobada.
- En desarrollo.
- Operativa.
- Degradada.
- Suspendida.
- Retirada.

El sistema debe diferenciar información en tiempo real, información programada, información histórica y estimaciones.

---

# 7. EMERGENCY INTELLIGENCE: CENTRO DE PROTECCIÓN CIUDADANA

## 7.1. Objetivo

Proporcionar información útil y contextualizada antes, durante y después de una emergencia.

Este módulo será una de las funciones prioritarias de la plataforma.

La solución debe permitir que una persona encuentre rápidamente información oficial y recomendaciones pertinentes para su ubicación.

## 7.2. Tipos de emergencias

- Terremotos.
- Tsunamis.
- Incendios forestales.
- Incendios estructurales.
- Inundaciones.
- Aluviones.
- Deslizamientos.
- Eventos meteorológicos extremos.
- Cortes de electricidad.
- Cortes de agua.
- Interrupciones de telecomunicaciones.
- Emergencias de transporte.
- Emergencias comunales.

## 7.3. Funcionalidades

- Centro de alertas.
- Consulta de alertas oficiales.
- Identificación de amenazas territoriales.
- Mapas de zonas de riesgo.
- Rutas de evacuación oficiales.
- Puntos de encuentro.
- Información de centros de salud.
- Ubicación de albergues.
- Contactos de emergencia.
- Protocolos de actuación.
- Información de servicios disponibles.
- Historial de alertas.
- Información de preparación familiar.
- Recomendaciones posteriores a emergencias.

## 7.4. Modo de emergencia

La aplicación contará con una interfaz simplificada y de acceso rápido.

Características:

- Pantalla de emergencia.
- Alertas relevantes para la zona.
- Instrucciones oficiales.
- Acceso rápido a mapas.
- Rutas de evacuación publicadas por fuentes competentes.
- Puntos de encuentro.
- Servicios de emergencia.
- Información de contacto.
- Últimos datos disponibles.
- Protocolos descargados previamente.

La interfaz debe priorizar legibilidad, rapidez, accesibilidad y bajo consumo de recursos.

## 7.5. Funcionamiento sin conexión

La PWA deberá permitir almacenar previamente:

- Protocolos básicos.
- Mapas de referencia.
- Zonas de evacuación publicadas.
- Puntos de encuentro.
- Contactos de emergencia.
- Información esencial de preparación.
- Última información descargada, con su fecha y hora.

Los reportes creados sin conexión podrán quedar en una cola local y sincronizarse cuando se recupere Internet.

La aplicación deberá informar claramente cuándo la información almacenada está desactualizada.

La recepción de nuevas alertas no puede garantizarse sin conectividad. La solución debe complementar, nunca reemplazar, los canales oficiales de alerta y comunicación.

## 7.6. Gobernanza de emergencias

La plataforma no debe inventar instrucciones de evacuación ni determinar autónomamente que una zona debe evacuarse.

Las instrucciones oficiales deben provenir de organismos competentes.

La IA podrá:

- Explicar una alerta oficial.
- Resumir instrucciones.
- Mostrar qué información corresponde a una ubicación.
- Relacionar datos territoriales.
- Identificar fuentes y horarios.
- Orientar hacia recursos oficiales.

Toda respuesta crítica deberá mostrar fuente, fecha, vigencia y nivel de certeza.

---

# 8. MOBILITY INTELLIGENCE: TRANSPORTE Y MOVILIDAD

## 8.1. Objetivo

Facilitar el acceso a información de transporte público y movilidad.

## 8.2. Funcionalidades

- Mapa de paraderos.
- Ubicación de estaciones.
- Recorridos de transporte.
- Horarios programados.
- Frecuencias publicadas.
- Ubicación de vehículos cuando exista información.
- Desvíos.
- Interrupciones.
- Cambios de recorrido.
- Alternativas de transporte.
- Información de accesibilidad.
- Integración con mapas urbanos.

## 8.3. Estándares

Priorizar:

- GTFS Static para recorridos, paradas, viajes y horarios.
- GTFS Realtime para posiciones, alertas y actualizaciones operacionales.
- APIs oficiales de transporte.
- Formatos geográficos abiertos cuando estén disponibles.

La plataforma deberá distinguir entre:

- Horario programado.
- Tiempo estimado.
- Posición reportada en tiempo real.
- Información histórica.
- Información no disponible.

No se presentará como tiempo real un dato que solamente corresponda a un horario programado.

---

# 9. AI URBAN AGENT: AGENTE DE INTELIGENCIA TERRITORIAL

## 9.1. Objetivo

Crear un agente de IA que funcione como asistente contextual para ciudadanos e instituciones.

No será solamente un chatbot. Tendrá capacidad de consultar herramientas, servicios y fuentes autorizadas.

## 9.2. Capacidades ciudadanas

Ejemplos de consultas:

- ¿Estoy en una zona de riesgo de tsunami?
- ¿Dónde se encuentra el punto de encuentro más cercano?
- ¿Qué alertas oficiales afectan mi comuna?
- ¿Qué transporte público funciona en este sector?
- ¿Dónde está el centro de salud más cercano?
- ¿Qué servicios de emergencia existen en esta zona?
- ¿Qué problemas urbanos se han reportado cerca?
- ¿Hay información meteorológica relevante para mi sector?
- ¿Dónde puedo encontrar información de evacuación?
- ¿Cómo puedo reportar un problema urbano?

## 9.3. Capacidades institucionales

- Resumir reportes territoriales.
- Identificar tendencias.
- Consultar indicadores.
- Detectar concentraciones de problemas.
- Generar informes.
- Comparar sectores.
- Identificar necesidades de mantenimiento.
- Apoyar la planificación.
- Consultar historial de intervenciones.

## 9.4. Arquitectura del agente

El agente tendrá acceso controlado a herramientas especializadas:

- Herramienta de información territorial.
- Herramienta meteorológica.
- Herramienta de emergencias.
- Herramienta de movilidad.
- Herramienta de reportes.
- Herramienta de servicios.
- Herramienta de análisis estadístico.
- Herramienta de información institucional.

## 9.5. Reglas de funcionamiento

- Consultar fuentes autorizadas.
- No inventar datos.
- Identificar la fuente.
- Indicar fecha de actualización.
- Diferenciar hechos de estimaciones.
- No revelar información privada.
- No ejecutar acciones sensibles sin autorización.
- No reemplazar decisiones de organismos competentes.
- Mantener registro de las consultas y operaciones que requieran auditoría.
- Aplicar permisos según el tipo de usuario.

## 9.6. Respuestas críticas

En emergencias, el agente deberá utilizar respuestas conservadoras y basadas en información oficial.

Si no encuentra información confiable, deberá decirlo expresamente y dirigir a los canales oficiales pertinentes.

No deberá diagnosticar daños estructurales, garantizar seguridad de edificios ni recomendar rutas no verificadas como rutas oficiales de evacuación.

---

# 10. CIVIC INTELLIGENCE: REPORTES URBANOS

## 10.1. Objetivo

Permitir que los ciudadanos documenten problemas urbanos mediante fotografía, ubicación geográfica y descripción.

## 10.2. Categorías

1. Infraestructura vial.
2. Mobiliario urbano.
3. Accesibilidad y movilidad.
4. Espacios públicos.
5. Limpieza y medioambiente.
6. Alumbrado y servicios.
7. Seguridad e infraestructura.
8. Otros problemas urbanos.

## 10.3. Registro de reportes

Cada reporte podrá contener:

- Identificador.
- Usuario interno.
- Categoría.
- Subcategoría.
- Descripción.
- Fotografía.
- Coordenadas.
- Precisión GPS.
- Región.
- Comuna.
- Fecha.
- Criticidad.
- Resultado de IA.
- Estado.
- Historial de eventos.

La ubicación del incidente debe diferenciarse de la ubicación personal del usuario.

## 10.4. Fotografías

- Cámara o galería.
- Vista previa.
- Compresión.
- Validación MIME.
- Límites de tamaño.
- Eliminación de metadatos EXIF.
- Almacenamiento privado.
- Copias públicas protegidas.
- Detección y difuminado de rostros.
- Protección de patentes y elementos identificables.

## 10.5. Duplicados

El sistema identificará reportes potencialmente duplicados mediante:

- Distancia geográfica.
- Categoría.
- Descripción.
- Antigüedad.
- Similitud visual.
- Hash de imágenes.

Criterios iniciales de proximidad:

- Menos de 15 metros: candidato fuerte a duplicado.
- Entre 15 y 40 metros: requiere comparación.
- Más de 40 metros: no descartar automáticamente.

La proximidad nunca será motivo suficiente para rechazar automáticamente un reporte.

---

# 11. MOTOR DE INTELIGENCIA ARTIFICIAL PARA REPORTES

## 11.1. Capacidades

La IA analizará:

- Elementos urbanos.
- Deterioro visible.
- Categoría y subcategoría.
- Descripción.
- Gravedad visual.
- Riesgos potenciales.
- Exposición.
- Evidencia.
- Pertinencia.
- Recomendaciones de revisión.

No debe inferir daños ocultos, profundidad, resistencia estructural ni dimensiones exactas sin evidencia suficiente.

## 11.2. Criticidad

Modelo inicial:

C = 0.40G + 0.35R + 0.25E

Donde:

- G: gravedad.
- R: riesgo potencial.
- E: exposición.

Cada variable utiliza una escala de 1 a 5.

Umbrales:

- 1.00–1.79: informativo.
- 1.80–2.59: bajo.
- 2.60–3.39: moderado.
- 3.40–4.19: alto.
- 4.20–5.00: crítico.

Los pesos y umbrales deberán configurarse por categoría y validarse con especialistas. Este indicador es una herramienta de clasificación, no una evaluación profesional de riesgo.

## 11.3. Confianza

- 0.85–1.00: resultado confiable sujeto a confirmación.
- 0.65–0.84: advertencia y posibilidad de corrección.
- Menor a 0.65: solicitar evidencia adicional o revisión.

Estos valores son umbrales operativos iniciales, no probabilidades calibradas de exactitud.

## 11.4. Flujo

1. Ciudadano crea el reporte.
2. Se almacena la evidencia.
3. Se registra la geolocalización.
4. Se genera un proceso asíncrono.
5. La IA analiza el contenido.
6. Se almacena el resultado.
7. El ciudadano revisa y confirma o corrige.
8. El reporte puede publicarse.
9. Comunidad y analistas pueden aportar verificaciones.
10. Se actualiza el historial.

---

# 12. INTELLIGENCE ANALYTICS: INFRAESTRUCTURA Y PLANIFICACIÓN TERRITORIAL

## 12.1. Objetivo

Convertir los datos ciudadanos, institucionales y públicos en información útil para mejorar la infraestructura y la gestión de las ciudades.

## 12.2. Análisis

- Concentración geográfica de problemas.
- Recurrencia por sector.
- Tendencias temporales.
- Deterioro visible.
- Problemas de accesibilidad.
- Alumbrado.
- Estado de espacios públicos.
- Problemas de movilidad.
- Necesidades de mantenimiento.
- Relación con amenazas territoriales.
- Seguimiento de intervenciones.

## 12.3. Indicadores

- Reportes por categoría.
- Reportes por comuna.
- Reportes por sector.
- Tiempo de respuesta.
- Tiempo de intervención.
- Porcentaje de resolución verificada.
- Recurrencia de problemas.
- Sectores con mayor concentración.
- Evolución mensual.
- Participación ciudadana.

## 12.4. Infraestructura crítica

La plataforma podrá ayudar a identificar patrones y necesidades de revisión relacionados con infraestructura relevante.

Sin embargo:

- No reemplazará inspecciones profesionales.
- No realizará certificaciones estructurales.
- No determinará por sí sola la seguridad de instalaciones.
- No publicará vulnerabilidades detalladas de infraestructura estratégica.
- La información sensible tendrá acceso restringido.

Los análisis deberán diferenciar reportes ciudadanos, evidencia, inferencias de IA y diagnósticos técnicos profesionales.

---

# 13. CIVIC MANAGEMENT: PANEL INSTITUCIONAL

## 13.1. Objetivo

Entregar a municipios e instituciones herramientas para consultar información territorial y documentar la gestión de problemas urbanos.

## 13.2. Funcionalidades

- Mapa territorial.
- Reportes por comuna y sector.
- Filtros por categoría.
- Filtros por criticidad.
- Tendencias.
- Historial.
- Seguimiento de intervenciones.
- Evidencias.
- Estadísticas.
- Exportación de informes.
- Indicadores de gestión.

## 13.3. Estados de los reportes

- Detectado.
- Analizado por IA.
- Confirmado.
- Publicado.
- Verificado.
- Priorizado.
- En gestión institucional.
- Intervenido.
- Resolución pendiente de verificación.
- Solución verificada.

## 13.4. Separación de responsabilidades

El sistema distinguirá:

- Reporte ciudadano.
- Observación analítica.
- Compromiso institucional.
- Intervención documentada.
- Resolución verificada.

Las instituciones no podrán eliminar reportes silenciosamente, alterar la identidad ciudadana, modificar XP o reputación ni manipular resultados de IA sin trazabilidad.

---

# 14. CIVIC IMPACT: EMPRESAS Y PATROCINADORES

## 14.1. Objetivo

Permitir que empresas, fundaciones y organizaciones contribuyan al mejoramiento urbano mediante campañas, iniciativas, premios y financiamiento.

## 14.2. Modalidades

- Patrocinio de temporadas.
- Patrocinio de misiones.
- Financiamiento de premios.
- Campañas de recuperación urbana.
- Apoyo a reparaciones.
- Donaciones.
- Iniciativas medioambientales.
- Equipamiento comunitario.

## 14.3. Flujo

1. Propuesta.
2. Revisión.
3. Aprobación.
4. Publicación de objetivos.
5. Registro del compromiso.
6. Recepción del aporte.
7. Ejecución.
8. Verificación.
9. Informe de impacto.
10. Cierre.

Estados:

- Propuesto.
- Aprobado.
- Comprometido.
- Recibido.
- En ejecución.
- Ejecutado.
- Verificado.
- Cerrado.

Se deberá distinguir claramente entre aportes comprometidos, recibidos y efectivamente ejecutados.

## 14.4. Restricciones

Los patrocinadores no podrán:

- Acceder a datos personales privados.
- Alterar reportes.
- Modificar resultados de IA.
- Manipular rankings.
- Controlar la moderación.
- Eliminar información desfavorable.
- Comprar reputación.
- Modificar la priorización técnica.

---

# 15. SISTEMA DE GAMIFICACIÓN Y NARRATIVA

## 15.1. Objetivo

Incentivar la participación ciudadana mediante una experiencia de juego que contribuya a mejorar el conocimiento y cuidado de las ciudades.

La gamificación será un mecanismo de participación, no el centro de las funciones de protección ciudadana.

## 15.2. Historia

Narrativa principal: exploradores urbanos que ayudan a descubrir, documentar y mejorar la ciudad.

Jerarquía:

Historia → Temporadas → Capítulos → Misiones → Acciones → Logros y recompensas.

## 15.3. Temporadas

Ejemplos:

- Recuperemos nuestra ciudad.
- Calles para todos.
- Barrios más limpios.
- Iluminemos nuestros espacios.
- Recuperemos los espacios públicos.
- Ciudades preparadas.

## 15.4. Misiones

- Individuales.
- Colectivas.
- Especializadas.
- Territoriales.
- De verificación.
- De impacto.

No se premiarán reportes artificiales, duplicados ni acciones diseñadas para manipular el sistema.

El progreso colectivo se calculará utilizando información validada.

---

# 16. AVATAR PIXEL ART

## 16.1. Concepto

Cada jugador contará con un avatar personalizable de estilo pixel art de 8 bits.

## 16.2. Elementos

- Apariencia.
- Cabello.
- Rostro.
- Tono de piel.
- Gorros.
- Sombreros.
- Cascos.
- Ropa.
- Calzado.
- Mochilas.
- Lentes.
- Relojes.
- Linternas.
- Cámaras.
- Brújulas.
- Insignias.
- Efectos visuales.

## 16.3. Rareza

- Básico.
- Especial.
- Raro.
- Épico.
- Legendario.

La rareza será exclusivamente estética. No otorgará ventajas competitivas ni aumentará la probabilidad de premios.

El sistema utilizará composición por capas, catálogo de elementos, inventario y equipamiento.

---

# 17. ECONOMÍA VIRTUAL Y PUNTUACIÓN

Se separarán cuatro indicadores.

## 17.1. XP

Experiencia acumulada no gastable.

Permite subir niveles, desbloquear misiones y obtener logros.

## 17.2. Créditos urbanos (CU)

Moneda virtual gastable en la tienda de artículos cosméticos.

No tiene valor monetario, no se transfiere, no se retira y no se convierte en dinero.

En el modelo inicial no se podrá comprar con dinero real.

## 17.3. Reputación

Indicador de calidad y confiabilidad de las contribuciones.

No se compra ni se gasta.

## 17.4. Impacto

Indicador de contribuciones asociadas a resultados verificables.

No constituye moneda.

## 17.5. Recompensas iniciales configurables

- Reporte nuevo validado: +50 XP / +20 CU.
- Confirmación aceptada: +5 XP / +2 CU.
- Fotografía complementaria útil: +10 XP / +4 CU.
- Evidencia de reparación verificada: +30 XP / +12 CU.
- Problema solucionado con verificación final: +20 XP / +10 CU.

Se deberá impedir la duplicación de recompensas por una misma acción.

## 17.6. Niveles

- Observador: 0–99 XP.
- Explorador: 100–299 XP.
- Vigilante urbano: 300–699 XP.
- Guardián ciudadano: 700–1499 XP.
- Embajador urbano: 1500–2999 XP.
- Agente de cambio: 3000+ XP.

El ranking mensual utilizará XP ganado durante el período. El nivel permanente utilizará XP acumulado.

La compra de artículos no aumentará XP, reputación, ranking ni posibilidades de obtener premios.

---

# 18. TIENDA VIRTUAL

Permitirá adquirir elementos cosméticos mediante créditos urbanos.

Artículos:

- Ropa.
- Accesorios.
- Mochilas.
- Cascos.
- Lentes.
- Elementos especiales.
- Colecciones.
- Objetos de temporada.
- Elementos patrocinados.

Los objetos serán permanentes o tendrán condiciones de disponibilidad claramente indicadas.

El sistema registrará compras, movimientos de créditos e inventario.

---

# 19. PREMIOS REALES DE TEMPORADA

Al finalizar determinadas temporadas se podrán entregar premios reales mediante mecanismos de selección aleatoria entre participantes elegibles.

## 19.1. Elegibilidad

Las condiciones podrán incluir:

- Cuenta verificada.
- Mínimo de contribuciones aceptadas.
- Participación mínima.
- Ausencia de sanciones por fraude.
- Requisitos publicados previamente.

## 19.2. Sorteo

El sorteo no otorgará mayor probabilidad por tener más puntos ni por comprar objetos.

Se establecerán grupos de elegibilidad y oportunidades equivalentes dentro de cada categoría.

El proceso deberá registrar:

- Temporada.
- Fecha de cierre.
- Bases.
- Participantes elegibles.
- Premios.
- Método de selección.
- Algoritmo.
- Evidencia criptográfica.
- Resultados.
- Estado de entrega.

La identidad de los ganadores será validada privadamente. La publicación utilizará alias cuando corresponda.

## 19.3. Cumplimiento

Antes de implementar premios se realizará revisión jurídica en Chile para definir bases, condiciones, autorizaciones y obligaciones aplicables a concursos y sorteos.

---

# 20. COMUNIDAD Y ANÁLISIS PROFESIONAL

La plataforma permitirá que los reportes sean complementados por dos mecanismos.

## 20.1. Validación comunitaria

Los ciudadanos podrán:

- Confirmar información.
- Aportar fotografías.
- Complementar descripciones.
- Informar cambios.
- Señalar posibles duplicados.
- Confirmar resoluciones visibles.

La reputación dependerá de la calidad y consistencia de las contribuciones.

## 20.2. Revisión profesional

Se podrán incorporar analistas especializados con perfiles y permisos específicos.

La plataforma deberá registrar:

- Identidad profesional verificada cuando corresponda.
- Especialidad.
- Alcance de revisión.
- Observaciones.
- Evidencia.
- Fecha.
- Historial.

La revisión profesional no debe confundirse automáticamente con una certificación técnica o diagnóstico oficial.

---

# 21. SEGURIDAD, PRIVACIDAD Y GOBERNANZA

## 21.1. Identidad y datos

- Identidad privada separada del perfil público.
- Datos personales cifrados.
- Comunicación HTTPS.
- Acceso por roles.
- Sesiones revocables.
- Autenticación segura.
- Auditoría de operaciones.
- Minimización de información.
- Política de retención.
- Gestión de solicitudes de titulares.

## 21.2. Autenticación inicial

- Registro con correo.
- OTP de seis dígitos.
- Expiración de cinco minutos.
- Almacenamiento del código mediante hash.
- Rate limiting.
- Control de intentos.
- Sesiones seguras.
- Cookies HttpOnly, Secure y SameSite.

La arquitectura deberá permitir incorporar mecanismos adicionales de autenticación.

## 21.3. Protección de fotografías

- EXIF eliminado.
- Almacenamiento privado.
- Copias públicas separadas.
- Difuminado de rostros y patentes.
- Permisos de visualización.
- Retención definida.

## 21.4. Integridad

- Historial de eventos.
- Auditoría.
- Movimientos inmutables.
- Idempotencia.
- Control de concurrencia.
- Prevención de fraude.
- Conciliación de saldos.
- Registro de accesos sensibles.

## 21.5. Separación institucional

Los municipios y patrocinadores tendrán permisos delimitados.

La participación institucional no concede acceso automático a datos personales.

## 21.6. Marco normativo

El diseño deberá considerar la Ley 19.628 y la Ley 21.719, sus modificaciones y fechas de entrada en vigor aplicables al momento del tratamiento.

Se requiere revisión jurídica de:

- Bases de licitud.
- Consentimiento cuando corresponda.
- Finalidades.
- Minimización.
- Derechos de titulares.
- Conservación.
- Proveedores.
- Transferencias de datos.
- Incidentes.
- Tratamiento de datos de menores.
- Responsabilidades de la plataforma.

---

# 22. ARQUITECTURA TECNOLÓGICA

## 22.1. Principio arquitectónico

Monolito modular con procesamiento asíncrono.

No se recomienda iniciar con microservicios. La separación lógica permitirá escalar componentes cuando exista una necesidad real.

## 22.2. Frontend

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- PWA.
- Diseño Mobile First.
- Service Workers.
- IndexedDB para datos locales.
- Mapas mediante proveedor compatible con datos geográficos.

## 22.3. Backend

- Node.js.
- NestJS.
- TypeScript.
- API REST.
- Autenticación y autorización.
- Procesamiento asíncrono.
- Integraciones externas.
- Servicios de IA desacoplados.

## 22.4. Base de datos

- PostgreSQL.
- PostGIS.
- Migraciones versionadas.
- Índices espaciales GIST.
- Consultas geográficas.
- Datos normalizados.

Coordenadas en WGS84, EPSG:4326, con almacenamiento espacial apropiado.

## 22.5. Infraestructura

- Podman (contenedores OCI rootless y daemonless).
- Hosting económico para API.
- Hosting estático para frontend.
- Almacenamiento S3 compatible.
- Servicio de correo OTP.
- Procesamiento de IA desacoplado.
- Backups.
- Monitoreo.
- Registro de errores.

Los servicios gratuitos y free tiers se podrán utilizar cuando sus condiciones sean adecuadas, sin asumir que serán permanentes ni suficientes para operación nacional.

## 22.6. Procesamiento asíncrono

Inicialmente podrá utilizarse PostgreSQL para gestionar trabajos.

Redis y BullMQ se incorporarán cuando el volumen y la concurrencia lo justifiquen.

## 22.7. Estructura del monorepo

- apps/web
- apps/api
- packages/contracts
- packages/types
- packages/validation
- database/migrations
- database/seeds
- database/spatial
- docs
- infrastructure
- tests

---

# 23. MODELO DE DATOS

## 23.1. Identidad

- users
- private_user_data
- public_profiles
- otp_codes
- sessions

## 23.2. Territorio

- countries
- regions
- provinces
- communes
- sectors
- categories
- subcategories

## 23.3. Reportes e IA

- reports
- report_media
- ai_analyses
- report_events
- report_sources
- report_relationships

## 23.4. Comunidad

- validations
- comments
- reputation_scores
- reputation_events
- analyst_profiles
- analyst_reviews

## 23.5. Datos externos

- data_sources
- data_source_versions
- integration_jobs
- external_alerts
- weather_observations
- transport_agencies
- transport_stops
- transport_routes
- transport_trips
- transport_alerts
- geographic_datasets

## 23.6. Emergencias

- emergency_events
- emergency_alerts
- emergency_protocols
- evacuation_zones
- evacuation_routes
- meeting_points
- emergency_facilities
- emergency_resources
- emergency_event_history

La información de rutas y puntos oficiales deberá conservar referencia, fecha y organismo responsable.

## 23.7. Juego

- stories
- seasons
- chapters
- missions
- mission_requirements
- mission_participations
- player_progress
- player_specializations
- experience_transactions

## 23.8. Avatar e inventario

- avatar_profiles
- avatar_parts
- avatar_catalog
- avatar_inventory
- avatar_equipment
- avatar_collections

## 23.9. Economía

- virtual_wallets
- virtual_currency_transactions
- virtual_store_items
- virtual_purchases
- point_transactions

## 23.10. Instituciones

- institutions
- institution_members
- institution_permissions
- institution_report_assignments
- intervention_records
- impact_records
- impact_evidence
- impact_verifications

## 23.11. Patrocinadores

- sponsors
- sponsor_users
- campaigns
- campaign_missions
- sponsorship_contributions
- funding_transactions
- sponsor_reports

## 23.12. Premios

- rewards
- reward_inventory
- reward_redemptions
- reward_delivery_events
- season_prize_campaigns
- prize_definitions
- prize_eligibility_rules
- prize_eligible_players
- prize_draws
- prize_draw_results
- prize_redemptions
- prize_delivery_records

## 23.13. Administración

- moderation_actions
- audit_logs
- system_config
- access_logs
- security_events

Los movimientos de XP, créditos, reputación y financiamiento serán inmutables. Los saldos se derivarán de las transacciones y podrán conciliarse.

---

# 24. API REST INICIAL

Prefijo: `/api/v1`.

## 24.1. Autenticación

- POST `/auth/register`
- POST `/auth/otp/request`
- POST `/auth/otp/verify`
- POST `/auth/logout`

## 24.2. Usuarios

- GET `/users/me`
- PATCH `/users/me`

## 24.3. Reportes

- POST `/reports`
- POST `/reports/:id/media`
- POST `/reports/:id/analyze`
- POST `/reports/:id/confirm`
- GET `/reports`
- GET `/reports/nearby`
- GET `/reports/:id`
- POST `/reports/:id/validate`
- POST `/reports/:id/evidence`

## 24.4. Emergencias

- GET `/emergency/alerts`
- GET `/emergency/alerts/:id`
- GET `/emergency/events`
- GET `/emergency/protocols`
- GET `/emergency/protocols/:id`
- GET `/emergency/zones`
- GET `/emergency/evacuation-routes`
- GET `/emergency/meeting-points`
- GET `/emergency/facilities`
- GET `/emergency/resources`

## 24.5. Movilidad

- GET `/mobility/agencies`
- GET `/mobility/stops`
- GET `/mobility/routes`
- GET `/mobility/trips`
- GET `/mobility/schedules`
- GET `/mobility/vehicles`
- GET `/mobility/alerts`
- GET `/mobility/nearby`

## 24.6. Información territorial

- GET `/territory/regions`
- GET `/territory/communes`
- GET `/territory/sectors`
- GET `/territory/layers`
- GET `/territory/nearby`

## 24.7. Agente de IA

- POST `/agent/query`
- GET `/agent/sources`
- GET `/agent/conversations`
- GET `/agent/conversations/:id`

El acceso a conversaciones y su retención estarán sujetos a las políticas de privacidad.

## 24.8. Juego

- GET `/stories`
- GET `/seasons`
- GET `/seasons/:id`
- GET `/seasons/:id/chapters`
- GET `/missions`
- GET `/missions/:id`
- POST `/missions/:id/participate`
- GET `/users/me/progress`
- GET `/users/me/points`
- GET `/leaderboard`

## 24.9. Avatar y tienda

- GET `/avatar/catalog`
- GET `/users/me/avatar`
- PATCH `/users/me/avatar`
- GET `/users/me/inventory`
- GET `/store/items`
- POST `/store/purchases`

## 24.10. Analistas

- GET `/analyst/reports`
- GET `/analyst/reports/:id`
- POST `/analyst/reports/:id/review`

## 24.11. Instituciones

- GET `/institutions/me`
- GET `/institutions/me/reports`
- POST `/institutions/reports/:id/interventions`
- POST `/institutions/interventions/:id/evidence`

## 24.12. Patrocinadores

- GET `/sponsors/me`
- POST `/sponsors/campaigns`
- GET `/sponsors/campaigns`
- GET `/sponsors/campaigns/:id/report`

Los procesos de IA e integraciones utilizarán trabajos asíncronos con identificadores de seguimiento.

Los endpoints administrativos y de sorteo estarán protegidos por roles y auditoría.

---

# 25. REQUISITOS NO FUNCIONALES

## 25.1. Rendimiento

- Interfaz adaptable desde 360 px.
- Carga progresiva.
- Optimización de imágenes.
- Consultas espaciales indexadas.
- Procesamiento asíncrono.
- Paginación.
- Caché controlada.

## 25.2. Compatibilidad

- Chrome Android.
- Safari iOS.
- Navegadores de escritorio.
- Instalación PWA.
- Acceso a cámara y GPS con permisos.

## 25.3. Disponibilidad

- Monitoreo de servicios.
- Recuperación ante fallos.
- Backups.
- Plan de continuidad.
- Manejo de degradación de APIs externas.
- Visualización de antigüedad de datos.

## 25.4. Accesibilidad

Objetivo WCAG 2.2 AA.

- Contraste.
- Navegación por teclado.
- Lectores de pantalla.
- Etiquetas.
- Tamaños táctiles.
- Lenguaje comprensible.
- Alternativas a mapas y gráficos.

## 25.5. Seguridad

- HTTPS.
- RBAC.
- Validación backend.
- Rate limiting.
- Protección de sesiones.
- Auditoría.
- Control de acceso a archivos.
- Pruebas de seguridad.
- Gestión de secretos.
- Recuperación de datos.

---

# 26. CRITERIOS DE ACEPTACIÓN

## Ciudadanía

- El usuario puede registrarse y acceder.
- Puede utilizar un alias.
- Puede crear reportes con ubicación y fotografías.
- Puede revisar el análisis de IA.
- Puede confirmar o corregir el resultado.
- Puede consultar el mapa público.
- Su identidad privada no aparece públicamente.

## Emergencias

- El usuario puede consultar alertas disponibles.
- Puede visualizar información oficial y sus fuentes.
- Puede consultar protocolos.
- Puede acceder a información descargada sin conexión.
- Puede distinguir información vigente de información almacenada.
- El sistema no inventa rutas ni instrucciones oficiales.

## Transporte

- El usuario puede consultar paraderos y recorridos disponibles.
- Puede consultar horarios.
- Puede distinguir horarios programados de datos en tiempo real.
- La plataforma informa cuando una fuente no está disponible.

## Agente de IA

- Puede responder preguntas utilizando herramientas autorizadas.
- Identifica las fuentes consultadas.
- Informa la antigüedad de los datos.
- No revela datos privados.
- Reconoce cuando no dispone de información suficiente.

## Inteligencia territorial

- Puede visualizar reportes georreferenciados.
- Puede generar estadísticas.
- Puede detectar recurrencia.
- Puede diferenciar reportes de diagnósticos profesionales.
- Permite analizar sectores y categorías.

## Instituciones

- Pueden consultar información autorizada.
- Pueden registrar intervenciones.
- Pueden adjuntar evidencias.
- Pueden generar informes.
- No pueden modificar silenciosamente los reportes ciudadanos.

## Gamificación

- El usuario puede participar en misiones.
- Obtiene XP y CU según reglas.
- Puede personalizar su avatar.
- Puede consultar su progreso.
- No puede comprar reputación ni ventajas competitivas.

## Patrocinadores

- Pueden registrar campañas.
- Pueden documentar compromisos.
- Pueden informar aportes recibidos y ejecutados.
- No pueden manipular reportes ni acceder a datos personales.

---

# 27. ROADMAP DE DESARROLLO

El proyecto se desarrollará incrementalmente. No se implementarán todos los módulos en paralelo.

## Fase 1 — Núcleo ciudadano

- Repositorio.
- Podman.
- PostgreSQL y PostGIS.
- Autenticación OTP.
- Identidad privada y alias.
- PWA.
- Reportes.
- GPS.
- Fotografías.
- IA para clasificación.
- Confirmación ciudadana.
- Mapa.
- Historia y temporada inicial.
- Misiones básicas.
- XP y niveles.

## Fase 2 — Protección ciudadana

- Centro de emergencias.
- Integración de fuentes oficiales.
- Protocolos.
- Mapas de amenazas.
- Puntos de encuentro.
- Información de servicios.
- Caché y mapas descargables.
- Modo de emergencia.
- Pruebas de funcionamiento sin conexión.

## Fase 3 — Movilidad y Data Hub

- Catálogo de fuentes.
- Integración GTFS.
- Paraderos.
- Recorridos.
- Horarios.
- GTFS Realtime cuando exista.
- Información meteorológica.
- Información territorial.
- Monitoreo de integraciones.

## Fase 4 — Agente inteligente

- Motor de herramientas.
- Consultas territoriales.
- Consultas meteorológicas.
- Consultas de emergencias.
- Consultas de movilidad.
- Respuestas con fuentes.
- Control de permisos.
- Auditoría.

## Fase 5 — Juego y comunidad

- Avatar.
- Personalización.
- Inventario.
- Créditos urbanos.
- Tienda.
- Colecciones.
- Capítulos.
- Misiones colectivas.
- Validación comunitaria.
- Analistas.
- Reputación.

## Fase 6 — Gestión institucional

- Panel municipal.
- Cuentas institucionales.
- Permisos.
- Intervenciones.
- Evidencias.
- Indicadores.
- Informes.
- Seguimiento territorial.

## Fase 7 — Patrocinadores e impacto

- Registro de organizaciones.
- Campañas.
- Aportes.
- Financiamiento.
- Premios.
- Elegibilidad.
- Sorteos auditables.
- Entregas.
- Informes de impacto.

## Fase 8 — Expansión nacional

- Nuevas comunas.
- Nuevas regiones.
- Integraciones nacionales.
- Nuevos organismos.
- Escalabilidad de infraestructura.
- Convenios.
- Evaluación de operación nacional.

---

# 28. INDICADORES DE ÉXITO

## Participación

- Usuarios registrados.
- Usuarios activos mensuales.
- Retención 7 y 30 días.
- Misiones completadas.
- Reportes recibidos.
- Participación por comuna.

## Calidad

- Ubicaciones válidas.
- Reportes aceptados.
- Duplicados detectados.
- Evidencias complementarias.
- Tiempo de análisis.
- Reportes revisados.

## Emergencias

- Fuentes oficiales integradas.
- Cobertura territorial.
- Antigüedad de datos.
- Disponibilidad de protocolos.
- Recursos descargables.
- Tiempo de actualización de alertas.
- Pruebas de recuperación sin conexión.

## Movilidad

- Cobertura de paraderos.
- Recorridos disponibles.
- Horarios actualizados.
- Fuentes en tiempo real.
- Disponibilidad de integraciones.

## Inteligencia territorial

- Sectores documentados.
- Problemas recurrentes identificados.
- Reportes asociados a intervenciones.
- Resoluciones verificadas.
- Informes generados.

## Juego

- Avatares personalizados.
- Uso de tienda.
- Misiones.
- Temporadas.
- Participación colectiva.
- Recompensas.

## Sostenibilidad

- Instituciones participantes.
- Organizaciones colaboradoras.
- Patrocinadores.
- Campañas.
- Aportes comprometidos.
- Aportes recibidos.
- Iniciativas ejecutadas.

---

# 29. MODELO DE SOSTENIBILIDAD

La plataforma será gratuita para la ciudadanía en sus funcionalidades fundamentales.

Las posibles fuentes de sostenibilidad serán:

- Convenios institucionales.
- Servicios de analítica territorial.
- Proyectos de innovación pública.
- Fondos concursables.
- Investigación universitaria.
- Patrocinios transparentes.
- Donaciones.
- Programas de responsabilidad social.
- Cooperación público-privada.

No se comercializarán datos personales ni se utilizará la información privada de los ciudadanos como fuente de ingresos.

Los servicios institucionales podrán ofrecer herramientas adicionales de análisis y gestión, manteniendo la independencia de la plataforma.

---

# 30. DOCUMENTACIÓN TÉCNICA DERIVADA

El proyecto deberá mantener documentación independiente y versionada:

- ARCHITECTURE.md
- DATABASE.md
- AI-SPECIFICATION.md
- API.md
- SECURITY.md
- PRIVACY.md
- EMERGENCY-SYSTEM.md
- DATA-SOURCES.md
- MOBILITY-INTEGRATION.md
- SMART-CITY-ANALYTICS.md
- GAME-DESIGN.md
- AVATAR-SYSTEM.md
- REWARDS-SYSTEM.md
- SPONSORSHIP.md
- QA-PLAN.md
- ROADMAP.md
- DEPLOYMENT.md
- CONTRIBUTING.md
- CHANGELOG.md

El PRD será el documento rector. Las especificaciones técnicas podrán ampliarlo, pero no contradecirlo sin una decisión formal de cambio.

---

# 31. DECISIONES PENDIENTES

Antes de iniciar la implementación completa se deberán definir:

1. Nombre comercial y dominio.
2. Identidad visual.
3. Diseño final del avatar y catálogo inicial.
4. Proveedores de hosting.
5. Servicio de correo OTP.
6. Proveedor y modelo de IA.
7. Almacenamiento de fotografías.
8. Cuotas y límites de uso.
9. Fuentes oficiales definitivas.
10. Frecuencia de sincronización de cada fuente.
11. Políticas de criticidad por categoría.
12. Políticas de retención de datos.
13. Reglamento de premios.
14. Revisión jurídica.
15. Criterios de acreditación profesional.
16. Roles institucionales.
17. Estrategia de continuidad operativa.
18. Plan de operación y soporte.
19. Modelo de financiamiento.
20. Alcance exacto del MVP.

---

# 32. PRINCIPIO DE IMPLEMENTACIÓN

El producto debe construirse de forma incremental, verificable y sostenible.

La primera versión no necesita resolver todos los problemas de una Smart City.

Debe demostrar que puede recibir información confiable de la ciudadanía, proteger la identidad de las personas, interpretar los datos y ofrecer valor real.

Luego podrá integrar fuentes oficiales, información de emergencias, transporte, análisis territorial e instituciones.

La seguridad, la privacidad, la trazabilidad y la independencia no serán características opcionales: serán condiciones estructurales del producto.

---

# 33. DEFINICIÓN FINAL DEL PRODUCTO

**Una plataforma nacional de inteligencia territorial y resiliencia urbana que conecta a las personas, las ciudades y las instituciones mediante información pública, participación ciudadana e inteligencia artificial.**

Su finalidad es:

- Proteger a las personas.
- Preparar a las comunidades ante emergencias.
- Mejorar el conocimiento de las ciudades.
- Facilitar la movilidad.
- Detectar problemas de infraestructura.
- Promover la participación.
- Apoyar decisiones institucionales.
- Contribuir a ciudades más seguras, informadas y resilientes.

**La tecnología debe estar al servicio de las personas y de la protección del territorio.**
