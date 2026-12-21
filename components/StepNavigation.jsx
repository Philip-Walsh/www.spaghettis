import React from 'react';
import styles from './styles/StepNavigation.module.css';

export default function StepNavigation({ currentStep, steps, onStepClick, navRef }) {
    return (
        <nav className={styles.stepNav} ref={navRef} aria-label="Order steps">
            {steps.map((step, index) => {
                const isActive = index === currentStep;
                const isCompleted = index < currentStep;
                const key = step.key || step.id;
                const label = step.label || step.title;
                const stepClass = [
                    styles.stepNavBtn,
                    isActive ? styles.active : '',
                    isCompleted ? styles.completed : '',
                ]
                    .filter(Boolean)
                    .join(' ');

                return (
                    <button
                        key={key}
                        type="button"
                        className={stepClass}
                        onClick={() => onStepClick(index)}
                        aria-current={isActive ? 'step' : undefined}
                        aria-controls={`step-${key}`}
                        aria-label={`Step ${index + 1}: ${label}`}
                    >
                        {step.icon && <span className={styles.stepNavBtnIcon}>{step.icon}</span>}
                        <span className={styles.stepNavBtnText}>{label}</span>
                    </button>
                );
            })}
        </nav>
    );
}
