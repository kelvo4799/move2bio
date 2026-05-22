import React from 'react';

export function FieldError({ errors, field }) {
    if (!errors) return null;
    
    // Retrieve error message(s) for the field. Errors can be an array or string.
    const fieldErrors = Array.isArray(errors) 
        ? errors 
        : typeof errors === 'object' && errors[field]
            ? errors[field]
            : null;

    if (!fieldErrors || fieldErrors.length === 0) return null;

    return (
        <p className="mt-1 text-xs text-red-500 font-medium" id={`${field}-error`}>
            {fieldErrors[0]}
        </p>
    );
}
