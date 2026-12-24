import {toMinutes} from './utils.js';

const MAX_TEXT = 80;

export const EMPTY_INFO = {
    meetingPlace: '',
    meetingTime: '',
    hotelName: '',
    hotelAddress: '',
    hotelPhone: '', 
    phones: {},
};

export function digitsOnly(text) {
    return text.replace(/\D/g, '');
}

export function isValidPhone(text) {
    return text.trim() === '' || digitsOnly(text).length === 10;
}

export function formatPhone(text) {
    const digits = digitsOnly(text);
    if (digits.length !== 10) return text;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export function validateInfo(info, members) {
    const errors = {};

    const time = info.meetingTime.trim();
    if (time && toMinutes(time) === null) {
        errors.meetingTime = 'Use a  24-hour time like 09:30';
    }

    ['meetingPlace', 'hotelName', 'hotelAddress'].forEach((key) => {
        if (info[key].length > MAX_TEXT) {
            errors[key] = `Keep it under ${MAX_TEXT} characters`;
        }
    });

    if (!isValidPhone(info.hotelPhone)) {
        errors.hotelPhone = 'use a 10-digit phone number';
    }

    members.forEach((member) => {
        if (!isValidPhone(info.phones[member] || '')) {
            errors[`phone-${member}`] = 'Use a 10-digit phone number';
        }
    });
    return errors;
}