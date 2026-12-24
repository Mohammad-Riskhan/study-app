import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Platform } from 'react-native';

import { formatShortDate, formatTime } from '@/utils/date';

import { DateTimeField } from './date-time-field';

const value = new Date(2026, 11, 25, 23, 59);

it('on Android, changes the day and time separately', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  const open = jest.spyOn(DateTimePickerAndroid, 'open').mockImplementation(() => {});
  const onChange = jest.fn();
  await render(<DateTimeField label="Due" value={value} onChange={onChange} />);
  const event = { nativeEvent: { timestamp: 0, utcOffset: 0 } };

  await fireEvent.press(screen.getByText(formatShortDate(value)));
  open.mock.calls[0][0].onValueChange!(event, new Date(2027, 0, 3, 0, 0));
  expect(onChange).toHaveBeenLastCalledWith(new Date(2027, 0, 3, 23, 59));

  await fireEvent.press(screen.getByText(formatTime(value)));
  open.mock.calls[1][0].onValueChange!(event, new Date(2027, 0, 3, 8, 30));
  expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 11, 25, 8, 30));
});
