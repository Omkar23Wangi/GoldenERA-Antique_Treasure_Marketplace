"use client";

import React, { createContext, useContext, useState } from 'react';
import Popup from '../components/Popup';

const PopupContext = createContext(undefined);

export const PopupProvider = ({ children }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [popupState, setPopupState] = useState({
        title: '',
        message: '',
        type: 'info'
    });

    const showAlert = (title, message, type = 'info') => {
        setPopupState({
            title,
            message,
            type,
            onConfirm: () => setIsOpen(false)
        });
        setIsOpen(true);
    };

    const showConfirm = (title, message, onConfirm, type = 'confirm') => {
        setPopupState({
            title,
            message,
            type,
            onConfirm: () => {
                onConfirm();
                setIsOpen(false);
            },
            onCancel: () => setIsOpen(false),
            confirmText: 'Yes, Proceed',
            cancelText: 'Cancel'
        });
        setIsOpen(true);
    };

    const hidePopup = () => setIsOpen(false);

    return (
        <PopupContext.Provider value={{ showAlert, showConfirm, hidePopup }}>
            {children}
            <Popup
                isOpen={isOpen}
                title={popupState.title}
                message={popupState.message}
                type={popupState.type || 'info'}
                onConfirm={popupState.onConfirm}
                onCancel={popupState.onCancel}
                confirmText={popupState.confirmText}
                cancelText={popupState.cancelText}
            />
        </PopupContext.Provider>
    );
};

export const usePopup = () => {
    const context = useContext(PopupContext);
    if (context === undefined) {
        throw new Error('usePopup must be used within a PopupProvider');
    }
    return context;
};
