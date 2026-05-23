import React, { createContext, useContext, useState, useEffect } from 'react';
import { loadNistData, calculateProfileScores } from '../lib/data';
import { sendReportWebhook } from '../lib/utils';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
    const [loading, setLoading] = useState(true);
    const [nistData, setNistData] = useState([]);
    const [profileQuestions, setProfileQuestions] = useState([]);

    // User State - Initialize from localStorage if available
    const [profileAnswers, setProfileAnswers] = useState(() => {
        const saved = localStorage.getItem('profileAnswers');
        return saved ? JSON.parse(saved) : {};
    });
    const [domainMultipliers, setDomainMultipliers] = useState(() => {
        const saved = localStorage.getItem('domainMultipliers');
        return saved ? JSON.parse(saved) : {};
    });
    const [evaluationAnswers, setEvaluationAnswers] = useState(() => {
        const saved = localStorage.getItem('evaluationAnswers');
        return saved ? JSON.parse(saved) : {};
    });
    const [isProfileComplete, setIsProfileComplete] = useState(() => {
        return localStorage.getItem('isProfileComplete') === 'true';
    });

    // Auth State
    const [users, setUsers] = useState(() => {
        const saved = localStorage.getItem('users');
        if (saved) return JSON.parse(saved);
        // Default Admin User
        return [{ email: 'admin', password: 'admin', name: 'Administrator' }];
    });

    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('user');
        return saved ? JSON.parse(saved) : null;
    });

    const login = (email, password) => {
        const foundUser = users.find(u => u.email === email && u.password === password);
        if (foundUser) {
            // Create session user (exclude password)
            const sessionUser = { email: foundUser.email, name: foundUser.name };
            setUser(sessionUser);
            localStorage.setItem('user', JSON.stringify(sessionUser));
            return true;
        }
        return false;
    };

    const register = (email, password, name) => {
        if (users.find(u => u.email === email)) {
            return { success: false, message: 'User already exists' };
        }
        const newUser = { email, password, name };
        const newUsers = [...users, newUser];
        setUsers(newUsers);
        localStorage.setItem('users', JSON.stringify(newUsers));

        // Auto login after register
        const sessionUser = { email, name };
        setUser(sessionUser);
        localStorage.setItem('user', JSON.stringify(sessionUser));
        return { success: true };
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    const [assessmentHistory, setAssessmentHistory] = useState(() => {
        const saved = localStorage.getItem('assessmentHistory');
        return saved ? JSON.parse(saved) : [];
    });

    // Assets State
    const [assets, setAssets] = useState(() => {
        const saved = localStorage.getItem('assets');
        return saved ? JSON.parse(saved) : [];
    });

    const [isAssetsComplete, setIsAssetsComplete] = useState(() => {
        return localStorage.getItem('isAssetsComplete') === 'true';
    });

    // Derived state
    const lastAssessmentDate = assessmentHistory.length > 0
        ? assessmentHistory[assessmentHistory.length - 1].date
        : null;

    const saveProfileAnswers = (answers) => {
        setProfileAnswers(answers);
        const multipliers = calculateProfileScores(answers, profileQuestions);
        setDomainMultipliers(multipliers);
        setIsProfileComplete(true);

        // Persist
        localStorage.setItem('profileAnswers', JSON.stringify(answers));
        localStorage.setItem('domainMultipliers', JSON.stringify(multipliers));
        localStorage.setItem('isProfileComplete', 'true');
        console.log("Profile Saved:", multipliers);
    };

    const saveEvaluationAnswer = (subId, value) => {
        setEvaluationAnswers(prev => {
            const newAnswers = { ...prev, [subId]: value };
            localStorage.setItem('evaluationAnswers', JSON.stringify(newAnswers));
            return newAnswers;
        });
    };

    // Check if current assessment is complete (all questions answered)
    const isAssessmentComplete = () => {
        return Object.keys(evaluationAnswers).length === nistData.length;
    };

    // Finalize ONLY complete assessments - creates history entry and generates report
    const finalizeAssessment = async () => {
        // Only finalize if all questions are answered
        if (!isAssessmentComplete()) {
            console.warn('Cannot finalize incomplete assessment');
            return null;
        }

        const newEntry = {
            id: Date.now(),
            date: new Date().toISOString(),
            answers: evaluationAnswers,
            multipliers: domainMultipliers,
            isComplete: true,
            reportGenerated: false
        };

        // Auto-trigger report webhook for complete assessments
        try {
            const success = await sendReportWebhook({
                user,
                evaluationAnswers,
                domainMultipliers,
                nistData
            });
            newEntry.reportGenerated = success;
        } catch (error) {
            console.error('Report generation failed:', error);
        }

        const newHistory = [...assessmentHistory, newEntry];
        setAssessmentHistory(newHistory);
        localStorage.setItem('assessmentHistory', JSON.stringify(newHistory));
        return newEntry;
    };

    // Update individual risk status (partial update) - NO history entry
    const updateRiskStatus = (subId, value) => {
        saveEvaluationAnswer(subId, value);
        // This is a partial update - does NOT create history entry
        // Does NOT generate report
        // Page will refresh to show changes
    };

    const resetEvaluation = () => {
        setEvaluationAnswers({});
        localStorage.removeItem('evaluationAnswers');
    };

    const deleteAssessment = (id) => {
        const newHistory = assessmentHistory.filter(h => h.id.toString() !== id.toString());
        setAssessmentHistory(newHistory);
        localStorage.setItem('assessmentHistory', JSON.stringify(newHistory));
    };

    // Asset Management Functions
    const addAsset = (asset) => {
        const newAsset = {
            ...asset,
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        const newAssets = [...assets, newAsset];
        setAssets(newAssets);
        localStorage.setItem('assets', JSON.stringify(newAssets));

        // Mark assets as complete if at least one asset exists
        if (!isAssetsComplete) {
            setIsAssetsComplete(true);
            localStorage.setItem('isAssetsComplete', 'true');
        }

        return newAsset;
    };

    // Bulk add assets (for CSV import)
    const addAssets = (assetsToAdd) => {
        const timestamp = Date.now();
        const newAssets = assetsToAdd.map((asset, index) => ({
            ...asset,
            id: `${timestamp}-${index}-${Math.random().toString(36).substr(2, 9)}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }));

        const updatedAssets = [...assets, ...newAssets];
        setAssets(updatedAssets);
        localStorage.setItem('assets', JSON.stringify(updatedAssets));

        // Mark assets as complete
        if (!isAssetsComplete && updatedAssets.length > 0) {
            setIsAssetsComplete(true);
            localStorage.setItem('isAssetsComplete', 'true');
        }

        return newAssets;
    };

    const updateAsset = (id, updates) => {
        const newAssets = assets.map(asset =>
            asset.id === id
                ? { ...asset, ...updates, updatedAt: new Date().toISOString() }
                : asset
        );
        setAssets(newAssets);
        localStorage.setItem('assets', JSON.stringify(newAssets));
    };

    const deleteAsset = (id) => {
        const newAssets = assets.filter(asset => asset.id !== id);
        setAssets(newAssets);
        localStorage.setItem('assets', JSON.stringify(newAssets));
    };

    const addThreatToAsset = (assetId, threat) => {
        const newAssets = assets.map(asset => {
            if (asset.id === assetId) {
                const threats = asset.threats || [];
                return {
                    ...asset,
                    threats: [...threats, { ...threat, id: Date.now().toString() }],
                    updatedAt: new Date().toISOString()
                };
            }
            return asset;
        });
        setAssets(newAssets);
        localStorage.setItem('assets', JSON.stringify(newAssets));
    };

    const updateThreatInAsset = (assetId, threatId, updates) => {
        const newAssets = assets.map(asset => {
            if (asset.id === assetId) {
                const threats = (asset.threats || []).map(threat =>
                    threat.id === threatId ? { ...threat, ...updates } : threat
                );
                return { ...asset, threats, updatedAt: new Date().toISOString() };
            }
            return asset;
        });
        setAssets(newAssets);
        localStorage.setItem('assets', JSON.stringify(newAssets));
    };

    const deleteThreatFromAsset = (assetId, threatId) => {
        const newAssets = assets.map(asset => {
            if (asset.id === assetId) {
                const threats = (asset.threats || []).filter(threat => threat.id !== threatId);
                return { ...asset, threats, updatedAt: new Date().toISOString() };
            }
            return asset;
        });
        setAssets(newAssets);
        localStorage.setItem('assets', JSON.stringify(newAssets));
    };

    useEffect(() => {
        const initData = async () => {
            setLoading(true);
            const data = await loadNistData();
            setNistData(data.nistData);
            setProfileQuestions(data.profileQuestions);
            setLoading(false);
        };
        initData();
    }, []);

    return (
        <DataContext.Provider value={{
            loading,
            nistData,
            profileQuestions,
            profileAnswers,
            domainMultipliers,
            evaluationAnswers,
            isProfileComplete,
            assessmentHistory,
            lastAssessmentDate,
            user,
            login,
            register,
            logout,
            saveProfileAnswers,
            saveEvaluationAnswer,
            finalizeAssessment,
            resetEvaluation,
            deleteAssessment,
            isAssessmentComplete,
            updateRiskStatus,
            assets,
            isAssetsComplete,
            addAsset,
            addAssets,
            updateAsset,
            deleteAsset,
            addThreatToAsset,
            updateThreatInAsset,
            deleteThreatFromAsset
        }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => useContext(DataContext);
