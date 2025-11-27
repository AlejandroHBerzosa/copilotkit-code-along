import React from 'react';

export default function DynamicUI({ html, title }) {
    return (
        <div className="w-full">
            {title && <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>}
            <div 
                dangerouslySetInnerHTML={{ __html: html }} 
                className="w-full overflow-x-auto prose prose-invert max-w-none"
            />
        </div>
    );
}
