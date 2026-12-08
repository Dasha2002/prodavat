# Маски переднего плана hero

Инструмент: встроенный `imagegen`, режим `background-extraction`, прозрачный фон.

- `img/team/DSC_6588.jpg` → `img/team/hero-window-desktop-mask.png`.
- `img/team/DSC_6537.jpg` → `img/team/hero-window-mobile-mask.png`.

Передний план использует исходные фотографии, а не сгенерированные цветные пиксели. Маски содержат только белый цвет и исходную альфу вырезок. При экспорте через Canvas удалены ненужные RGB-данные; прозрачность сохранена. Размер маски при отображении рассчитывается по размеру исходного снимка и `object-fit: cover`, положение совпадает с `object-position` фотографии.

Порядок слоёв внутри кадра: фотография (0), затемнение (1), бегущая строка (2), фотография с маской девушек (3). Текст и кнопка располагаются поверх кадра. Маска должна успешно загрузиться до появления логотипов. При уменьшении движения бегущая строка статична.

На ширине до 800 px включительно, вместе с мобильной фотографией, бегущая строка получает слой 4 и проходит поверх девушек.

## Промпт для компьютера

Use case: background-extraction. Edit target: supplied DSC_6588 photograph. Remove ONLY the grey wall background and its cast shadows, keeping BOTH women exactly as photographed on actual transparent alpha. CRITICAL: retain the FULL ORIGINAL LANDSCAPE CANVAS and exact framing, subject scale, positions, proportions, and bottom crop, including all empty transparent margins. Do not tightly crop, move, resize, redraw or alter either woman. Preserve every facial feature, expression, hair, hand, clothing edge and lighting unchanged. This image will be used as an alpha mask aligned over the original photograph in a website, so silhouette alignment is essential. Transparent background, no new shadow, no graphics, no text. Original image aspect ratio 2500:1669; keep that same aspect and layout. Save output as a project-bound transparent PNG asset.

## Промпт для телефона

Use case: background-extraction. Edit target: supplied DSC_6537 portrait photograph. Remove ONLY the light grey wall background and cast shadows, keeping BOTH women exactly as photographed on actual transparent alpha. CRITICAL: retain the FULL ORIGINAL PORTRAIT CANVAS, original aspect ratio 1669:2500, exact framing, subject scale, positions, proportions and bottom crop, including all empty transparent margins above and at sides. Do not tightly crop, move, resize, redraw or alter either woman. Preserve every facial feature, expression, hair, hand, clothing edge and lighting unchanged. Keep chair only where visible behind bodies; remove the wall visible through the gaps between arms, bodies, legs and chair. The alpha mask must align over the original photograph in a website. Transparent background, no new shadow, no graphics, no text. This is a production asset, exact silhouette registration is essential.
