## What changes

<!-- One or two sentences. Link the issue if there is one. -->

## Area

- [ ] Raspberry Pi software
- [ ] STM32 firmware / protocol
- [ ] PCB / wiring / power
- [ ] CAD
- [ ] Website
- [ ] Docs / guides

## Checks

- [ ] `cd raspberry && python -m pytest -q` (if Python changed)
- [ ] `python stm32/tests/run_host_tests.py` and `python stm32/blackpill_uart/build.py` (if firmware changed)
- [ ] `cd web && npm run lint && npm test && npm run build` (if the website changed)
- [ ] Docs updated where behaviour changed; nothing simulated is described as validated on hardware
- [ ] Motion changes keep the safety gates (heartbeat, ARM/START, profile limits)
