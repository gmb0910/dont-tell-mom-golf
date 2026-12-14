# Don't Tell Mom Golf

## Creative brief

The approved direction is a mischievous, colorful arcade game with an illustrated title screen, a quieter HUD, a clear view of the ball and big trick shots. It targets casual desktop and touch players. The title illustration sets the visual direction for all nine playable rooms. Keep the four clubs, family damage bill and Mom's noise countdown.

## Screen conventions

- TitleOverlay uses the original full-bleed living room illustration. Keep the golfer visible on the right, with the wordmark over the dark left third. In portrait, place the controls below the golfer. Keep instructions in How to play and practice starts in Hole select.
- GameHUD keeps score and noise in opposite top corners. SwingAndClubBar keeps clubs and charging at the bottom edge, stacked in portrait. Keep the area between the tee and the cup clear. The ball should be visible even when furniture crosses the sightline.
- In the 3D scene, yellow chevrons mark kickers and gold rings redirect the incoming shot at a fixed angle. A dotted guide ends at the first obstacle or previews one bank. Mint indicates a ring entry. Angled metal trays and fragile stacks invite ricochets and chain reactions. Charge and noise also have text or numerical feedback.
- Daily Smash uses the coral play button. Show just the live score, best or challenge target and damage in the HUD. The results use the same ink outlines and yellow type as the title. Use the original house art for the 1080 × 1350 downloadable card.
- Use the receipt for the round total, damage breakdown and best combo. Stars appear in the same order on the receipt and room picker. They represent par or better, no damage and a three-trick combo. Keep setup details out of player-facing menus.

- ComicPrint draws ink edges from depth and color differences, adds halftone dots in the shadows and casts a warm window pattern in world space. Space Camp uses cooler night lighting. Keep these effects behind the HUD.
- The nine-hole round is par 37. The room picker shows the target and par for every hole. Starting on a later hole plays the rest of the course as unranked practice.

## Asset inventory and styles

- public/house.webp is original generated game artwork, 1672 × 941, with the face near the upper right and the ball near center. TitleOverlay renders the wordmark separately as accessible SVG.
- public/neighborhood.webp supplies the illustrated outdoor view. The patterned rugs, printed signs and geometric tees are generated in the game.
- src/index.css defines the shared palette, outline, spacing and control styles. Use deep blue-green panels, gold for the primary action, mint for selection, and red for danger.
- The local Fontsource packages in src/main.tsx supply Luckiest Guy for the wordmark, Bangers for action labels and Nunito for body text. Use Lucide icons with accessible button names.
- Preserve keyboard, pointer and touch actions. Respect reduced-motion preferences for CSS animations and camera shake. Check narrow portrait, landscape and desktop before extending the HUD.
