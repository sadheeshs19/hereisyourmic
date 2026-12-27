# Bocado: App Store Connect, field by field (es-MX)

App Apple ID `6850249606`, bundle ID `com.snowpark.bocado`. Copy each block as it is. **Do not press "Submit for Review" until every item under "Before submitting" is done.**

> ## ⚠️ CHINA MUST BE EXCLUDED
> Pricing and Availability > App Availability > Edit: select all countries, then **untick China mainland**. Both subscriptions already leave China out. The app's own setting could not be read from here, so check it by eye.

## Before submitting

- [ ] The Netlify site `snowpark-bocado` is created in Sadheesh's own account. Every web address below depends on it. (`bocado-calorias.netlify.app` belongs to another app; do not use it.)
- [ ] Sadheesh approves the AI cost, and the server is live with its keys. Without this the photo analysis fails in review.
- [ ] https://snowpark-bocado.netlify.app/privacy.html and /support.html open in a browser.
- [ ] A build is uploaded, and a photo, a text analysis, a purchase and a restore all work in TestFlight.
- [ ] Sadheesh confirms the prices, the age rating and the privacy answers below.
- [ ] Paid Apps Agreement, tax and banking are active (Business section).

## App Information

| Field | Value |
|---|---|
| Primary language | Spanish (Mexico) |
| Name | see below |
| Subtitle | see below |
| Primary category | Health & Fitness |
| Secondary category | Food & Drink |
| Content rights | No third-party content |
| License agreement | Apple's standard EULA |
| Regulated medical device | No (only if asked) |
| Digital Services Act trader status | [SADHEESH TO CONFIRM; needed to sell in the EU] |

**Name**
<!--name:30-->
```
Bocado: Contador de Calorías
```

**Subtitle**
<!--subtitle:30-->
```
Macros con foto de tu comida
```

**Privacy Policy URL**
```
https://snowpark-bocado.netlify.app/privacy.html
```

## Version 1.0

**Promotional text**
<!--promo:170-->
```
Toma una foto de tus tacos, tu arepa o tu paella y recibe una estimación de calorías y macros. Corrige con tus palabras y lleva tu día en un solo lugar.
```

**Description**
<!--description:4000-->
```
Toma una foto de tu comida y Bocado estima las calorías, la proteína, los carbohidratos y las grasas.

HECHO PARA LA COMIDA DE AQUÍ
Tacos al pastor, chilaquiles, arepas, empanadas, ceviche, milanesa, paella. Bocado busca el plato por su nombre local y separa lo que hay en él.

TRES FORMAS DE AÑADIR
• Con una foto, desde la cámara o tu galería.
• Con tus palabras: "2 tacos al pastor y una horchata".
• A mano, con los datos de la etiqueta. Es gratis y no tiene límite.

CORRIGE SIN COMPLICARTE
¿Eran 4 tacos y llevaban queso? Escríbelo y Bocado vuelve a calcular. También puedes cambiar la porción o quitar un ingrediente.

TU META Y TU PROGRESO
Responde unas preguntas y recibe una meta diaria de calorías y macros. Mira tu día, tu semana, tu racha y tu peso.

TU DIARIO SE QUEDA EN TU TELÉFONO
No necesitas crear una cuenta. Antes de tu primer análisis te explicamos qué se envía y pedimos tu permiso. Para analizar una comida, Bocado envía la foto o el texto a Claude, la IA de Anthropic. Nuestro servidor borra la foto al terminar.

GRATIS Y BOCADO PRO
La versión gratis incluye 3 análisis con IA en total. Bocado Pro incluye hasta 30 análisis al día, y hasta 10 al día durante la prueba gratis.

Bocado Pro es una suscripción anual o semanal. El plan anual incluye 3 días de prueba gratis para nuevos suscriptores. El pago se carga a tu cuenta de Apple. La suscripción se renueva automáticamente salvo que la canceles al menos 24 horas antes de que termine el periodo. Puedes gestionarla y cancelarla en los ajustes de tu cuenta de Apple.

Las calorías y los macros son estimaciones y pueden no ser exactas. Bocado no es un producto médico, no detecta alérgenos y no sustituye el consejo de un médico o nutricionista. Las fuentes de los cálculos están en Ajustes > Cómo calculamos y fuentes.

Términos de uso: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
Política de privacidad: https://snowpark-bocado.netlify.app/privacy.html
```

**Keywords**
<!--keywords:100-->
```
dieta,nutricion,proteina,carbohidratos,bajar,peso,adelgazar,kcal,alimentos,saludable,deficit,diario
```

| Field | Value |
|---|---|
| Support URL | https://snowpark-bocado.netlify.app/support.html |
| Marketing URL | https://snowpark-bocado.netlify.app/ |
| Version | 1.0.0 |
| Copyright | 2026 Snow Park Interactive |
| What's New | not shown for a first version |
| Build | **[BUILD NUMBER: none uploaded yet from this work]** |
| Release | Manually release this version |

**Screenshots, iPhone 6.9"** (1320 x 2868), upload in this order from `store/screenshots/es-MX/iphone-6.9/`:
`01-home.png`, `02-result.png`, `03-add.png`, `04-describe.png`, `05-plan.png`, `06-progress.png`. No iPad set: the app is iPhone only.

They show the real app screens with sample data, rendered in a browser. None shows an analysed photo. Once the AI is live, replace `02-result.png` with one taken on an iPhone with a real meal photo.

## In-App Purchases: subscription group "Bocado Pro"

Both products already exist, are "Ready to Submit", and have prices in every territory they are sold in.

| | Annual | Weekly |
|---|---|---|
| Product ID | `bocado_pro_annual` | `bocado_pro_weekly` |
| Duration | 1 year | 1 week |
| Free trial | 3 days | none |
| US / Mexico | USD 29.99 / MXN 349 | USD 3.99 / MXN 49 |
| Spain | EUR 34.99 | EUR 3.99 |
| Colombia / Peru | COP 99,900 / PEN 129.90 | COP 14,900 / PEN 17.90 |
| Chile / Argentina | CLP 34,990 / USD 29.99 | CLP 4,990 / USD 3.99 |
| Display name (es-MX) | `Bocado Pro Anual` | `Bocado Pro Semanal` |

**Change two things on both products:**

1. The description says "Fotos sin límite", but Pro stops at 30 a day. Replace it with:
<!--sub:45-->
```
Hasta 30 análisis de comidas al día
```
2. Replace the review screenshot with `store/screenshots/subscription-review/paywall-1320x2868.png`, because the paywall changed.

**Subscription review notes** (replace on both):
```
Bocado Pro raises the limit from 3 AI meal analyses in total to up to 30 a day (10 a day during the free trial). To see the paywall: finish onboarding, or open Ajustes > Obtener Bocado Pro. The yearly plan has a 3-day free trial. No sign-in.
```

On the version page, under "In-App Purchases and Subscriptions", **select both**. A first subscription must be sent with an app version.

## App Privacy

Data collected: **Yes**. Tracking: **No** for everything. Purpose: **App Functionality** only.

| Data type | Linked to user | Why |
|---|---|---|
| Photos or Videos | Yes | Meal photo sent for analysis; the AI provider can keep it for up to about 30 days |
| Other User Content | Yes | Meal descriptions and corrections |
| User ID | Yes | Random ID made by the app, used by our server and RevenueCat |
| Purchase History | Yes | RevenueCat |

"Linked" is the cautious answer: the ID is random and there are no accounts, but purchases and analyses share it.

Not collected: name, email, contacts, location, health data (age, height, weight and goals never leave the phone), advertising data, analytics.
**Sadheesh to confirm:** whether to also tick Health for the meal results that our server holds for about a day.

## Age rating

| Question | Answer |
|---|---|
| Health or Wellness Topics | **Yes** (calorie tracking) |
| Medical or Treatment Information | None |
| Parental controls, age assurance | No |
| Unrestricted web access, user-generated content, messaging or chat, advertising | No |
| Violence, sexual content, profanity, horror, drugs, alcohol, tobacco, gambling, contests, loot boxes | None / No |

Accept the rating Apple works out. If it is under 13+, use the override to set **13+**, because the privacy policy says the app is not for children under 13.

## Pricing and Availability

Price: Free. Availability: **all countries and regions except China mainland**. Pre-order: no.

## App Review Information

Sign-in required: **No**. Contact name, phone and email: **[SADHEESH TO FILL IN]**

**Notes**
```
Bocado estimates calories and macros from a meal photo or a short description. The interface is in Spanish. No account or sign-in is needed.

HOW TO TEST
1. Tap "Empezar" and answer the questions (any values). A daily goal appears, then the paywall. Close it with the X.
2. Tap the + button, then "Tomar foto" or "Elegir de la galería". The first time, a screen explains that the photo goes to Anthropic's Claude AI. Tap "Permitir y continuar", then tap + and choose again.
3. Pick any photo of food. The result usually takes a few seconds. Tap "Guardar en mi día".
4. No food photo at hand? Choose "Describir con palabras" and type: 2 tacos al pastor y una horchata
5. "Corregir con mis palabras" recalculates from a correction, for example: eran 4 y con queso
6. "Añadir a mano" adds a meal without AI.

SUBSCRIPTIONS
The free version includes 3 AI analyses in total. The paywall opens after those, at the end of onboarding, or from Ajustes > Obtener Bocado Pro. Products: bocado_pro_annual (1 year, 3-day free trial) and bocado_pro_weekly (1 week). "Restaurar compras" is on the paywall and in Ajustes.

PRIVACY AND HEALTH
Photos are sent only after the user agrees, and our server deletes them when the analysis ends. Weight, height, age and goals stay on the device. Results are labelled as AI estimates, not medical advice. Sources for the calculations: Ajustes > Cómo calculamos y fuentes.
```

## Export compliance

Already answered in the build (`ITSAppUsesNonExemptEncryption` is false: only standard HTTPS).
