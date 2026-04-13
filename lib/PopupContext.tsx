"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';
import Popup, { PopupType } from '../components/Popup';

interface PopupOptions {
    title: string;
    message: string;
    type?: PopupType;
    confirmText?: string;
    cancelText?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
}

interface PopupContextType {
    showAlert: (title: string, message: string, type?: PopupType) => void;
    showConfirm: (title: string, message: string, onConfirm: () => void, type?: PopupType) => void;
    hidePopup: () => void;
}

const PopupContext = createContext<PopupContextType | undefined>(undefined);

export const PopupProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [popupState, setPopupState] = useState<PopupOptions>({
        title: '',
        message: '',
        type: 'info'
    });

    const showAlert = (title: string, message: string, type: PopupType = 'info') => {
        setPopupState({
            title,
            message,
            type,
            onConfirm: () => setIsOpen(false)
        });
        setIsOpen(true);
    };

    const showConfirm = (title: string, message: string, onConfirm: () => void, type: PopupType = 'confirm') => {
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
