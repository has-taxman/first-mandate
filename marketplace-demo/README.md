# First Mandate marketplace demo

## Open it
Double-click `index.html` in this folder. It opens in your browser, with nothing to install. Unzip the files first, because it will not work from inside the zip.

If you prefer to run it from a local web address and have Python, open a terminal in the folder above this one and run:
```
python -m http.server 5600 --directory marketplace-demo
```
Then open http://localhost:5600.

## Change the business rules
Edit `config.js`, save, refresh the page, then press **Reset demo** so the sample data is rebuilt with the new rules.

## Good to know
- All people, reviews and figures are sample data. See `SIMULATED.md` for what is not real.
- Data is saved in the browser you use. Another browser or computer starts with fresh sample data.
- Press **Reset demo** shortly before showing it. Sample dates are set at that moment.
- Fonts load from Google. Without internet, the demo still works with standard fonts.
