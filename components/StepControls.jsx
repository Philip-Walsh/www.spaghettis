import React from 'react';

export default function StepControls({
    onBack,
    onNext,
    canProceed,
    isLastStep,
    currentStep,
    currentStepKey,
}) {
    const isFirstStep =
        typeof currentStep === 'number' ? currentStep === 0 : currentStepKey === 'noodleBase';

    return (
        <div className="controls">
            <button
                className="button"
                onClick={onBack}
                disabled={isFirstStep || !onBack}
            >
                Back
            </button>
            <button
                className={`button ${isLastStep ? 'finishButton' : 'nextButton'}`}
                onClick={onNext}
                disabled={!canProceed}
            >
                {isLastStep ? 'Finish' : 'Next'}
            </button>
        </div>
    );
}
