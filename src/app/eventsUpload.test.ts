import { eventsUploadOn } from './eventsUpload';

describe('the events switch (owner, 2026-12-18: off for real students for now)', () => {
  it('debug builds send unless config says off', () => {
    expect(eventsUploadOn({}, true)).toBe(true);
    expect(eventsUploadOn({ events_upload: 'on' }, true)).toBe(true);
    expect(eventsUploadOn({ events_upload: 'off' }, true)).toBe(false);
  });

  it('release builds send nothing while the code switch is off, whatever config says', () => {
    expect(eventsUploadOn({}, false)).toBe(false);
    expect(eventsUploadOn({ events_upload: 'on' }, false)).toBe(false);
  });

  it('once the code switch is on, release needs config "on" too', () => {
    expect(eventsUploadOn({}, false, true)).toBe(false);
    expect(eventsUploadOn({ events_upload: 'on' }, false, true)).toBe(true);
    expect(eventsUploadOn({ events_upload: 'off' }, false, true)).toBe(false);
  });
});
