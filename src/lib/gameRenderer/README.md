### Example

How to use:

```javascript
export class GameLoaderScene extends BaseLoaderScene {
  constructor() {
    // Background and fill colors for the progress bar
    super({
      bgColor: someColor,
      fillColor: someColor,
    }); // Any colors in a format supported by PixiJS

    // Attach an object at the end of the progress bar
    this.setObjectAtFillEnd({
      object: someContainer,
      offset: { x: somePosition, y: somePosition }, // The offset adjusts the object's position from the end of the fill line.
      zIndex: someIndex, // 1 places it on top of the progress bar, 0 places it below
    });

    // Update progress (value from 0 to 1)
    this.updateProgress(progress);

    // Ensures the progress bar and elements are correctly positioned on resize
    this.onResize();

    // Destroy the loader scene when no longer needed
    this.destroyBaseLoaderScene();
  }
}
```

How to use:

```javascript
export class YourAnnouncer extends BaseAnnouncer {
  constructor() {
    super(tapToContinueTextConfig);

    // Show text with a counter and an optional isBuyMore flag
    this.showBaseAnnouncer(rootStore.gameStatusStore.isBuyMoreActive);

    // Start countdown timer from 5 to 1 and pass a callback to run when it finishes
    // ⚠️ The onHideCallback is required and will be triggered once the countdown reaches 0
    this.startBaseCountTimer(onHideFunction);

    // Hide base announcer
    this.hideBaseAnnouncer();

    // Update text positions on screen resize
    this.updateBaseTextPosition();

    // Fully destroy the announcer and its resources when no longer needed
    this.destroyBaseAnnouncer();
  }
}
```

```javascript
export class YourFreeSpinAnnouncer extends BaseFreeSpinAnnouncer {
  constructor() {
    super(tapToContinueTextConfig, youWonTextConfig, congratulationTextConfig);

    // Show base Free Spin announcer texts and start timer
    this.showBaseFSAnnouncer(onHideFunction);

    // Hide base Free Spin announcer
    this.hideBaseFSAnnouncer();

    // Update text and counter positions on screen resize
    this.onResize();

    // Fully destroy the Free Spin announcer and its resources when no longer needed
    this.destroyFSAnnouncer();
  }
}
```

```javascript
export class YourTotalWinAnnouncer extends BaseTotalWinAnnouncer {
  constructor() {
    super(tapToContinueTextConfig, totalWinTextConfig);

    // Show base Total Win announcer texts, start timer, and use isBuyMore param to control text position
    this.showBaseTotalWinAnnouncer(rootStore.gameStatusStore.isBuyMoreActive, onHideFunction);

    // Hide base Total Win announcer
    this.hideBaseTotalWinAnnouncer();

    // Update text and counter positions on screen resize
    this.onResize();

    // Fully destroy the Total Win announcer and its resources when no longer needed
    this.destroyTotalWinAnnouncer();
  }
}
```

```javascript
export class YourWinAnnouncer extends BaseWinAnnouncer {
  constructor() {
    super(
      WinAnnouncerConfig
    );

    // Start cycle of win announcer animations
    this.startWinCycle(rootStore.dataStore.totalWin, rootStore.balanceStore.serverBet)

    // Hide base Total Win announcer
    this.hideBaseTotalWinAnnouncer();

    // Skips one animation cycle of the win announcer 
    this.skip()

    // Update spine and counter positions on screen resize
    this.onResize();
  }
}
```

```javascript
export class YourSymbolPayTable extends BaseSymbolPayTable {
  constructor() {
    super(BaseSymbolPayTableConfig);

    // Show base symbol pay table
    this.show(symbolName, symbolSpine, animationName)

    // Hide base symbol pay table
    this.hide();
  }
}
```
