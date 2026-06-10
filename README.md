## Setup

- Configure `config.json` with your desired site and number of runs
- If the site you're checking has a consent gate, you will need to:
  - Create a new chrome profile locally
  - Locate it on disk
  - Copy it into `/.chrome-lighthouse-profile/`
  - (you can run the tool once to see what shape of profile the directory expects)

## Running

- Run `node index.ts` to generate the lighthouse run outputs
- Import your run scores into `output.ts` and run `node output.ts` to generate a tabulated CSV
