import { useState } from 'react';
import { motion } from 'framer-motion';

const MuscleDiagram = ({ onSelect, selected }) => {
  const bodyParts = [
    { id: 'chest', label: 'Chest', x: 150, y: 100 },
    { id: 'back', label: 'Back', x: 250, y: 160 },
    { id: 'shoulders', label: 'Shoulders', x: 150, y: 80 },
    { id: 'upper arms', label: 'Arms', x: 80, y: 120 },
    { id: 'upper legs', label: 'Legs', x: 150, y: 240 },
    { id: 'waist', label: 'Core', x: 150, y: 180 },
    { id: 'cardio', label: 'Cardio', x: 150, y: 20 }
  ];

  return (
    <div className="flex flex-col items-center gap-8">
      <svg
        className="muscle-diagram w-full max-w-sm"
        viewBox="0 0 300 350"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Cardio/Full Body Circle */}
        <motion.circle
          data-testid="body-part-cardio"
          cx="150"
          cy="30"
          r="25"
          fill={selected === 'cardio' ? '#ccff00' : 'rgba(255,255,255,0.1)'}
          stroke={selected === 'cardio' ? '#ccff00' : '#27272a'}
          strokeWidth="2"
          onClick={() => onSelect('cardio')}
          whileHover={{ scale: 1.1 }}
          className="cursor-pointer transition-all duration-300"
        />

        {/* Head */}
        <ellipse
          cx="150"
          cy="70"
          rx="20"
          ry="25"
          fill="rgba(255,255,255,0.05)"
          stroke="#27272a"
          strokeWidth="1"
        />

        {/* Shoulders */}
        <motion.rect
          data-testid="body-part-shoulders"
          x="100"
          y="85"
          width="100"
          height="20"
          fill={selected === 'shoulders' ? '#ccff00' : 'rgba(255,255,255,0.1)'}
          stroke={selected === 'shoulders' ? '#ccff00' : '#27272a'}
          strokeWidth="2"
          onClick={() => onSelect('shoulders')}
          whileHover={{ scale: 1.05 }}
          className="cursor-pointer transition-all duration-300"
        />

        {/* Arms */}
        <motion.rect
          data-testid="body-part-upper-arms"
          x="70"
          y="100"
          width="20"
          height="70"
          fill={selected === 'upper arms' ? '#ccff00' : 'rgba(255,255,255,0.1)'}
          stroke={selected === 'upper arms' ? '#ccff00' : '#27272a'}
          strokeWidth="2"
          onClick={() => onSelect('upper arms')}
          whileHover={{ scale: 1.05 }}
          className="cursor-pointer transition-all duration-300"
        />
        <motion.rect
          x="210"
          y="100"
          width="20"
          height="70"
          fill={selected === 'upper arms' ? '#ccff00' : 'rgba(255,255,255,0.1)'}
          stroke={selected === 'upper arms' ? '#ccff00' : '#27272a'}
          strokeWidth="2"
          onClick={() => onSelect('upper arms')}
          whileHover={{ scale: 1.05 }}
          className="cursor-pointer transition-all duration-300"
        />

        {/* Chest */}
        <motion.rect
          data-testid="body-part-chest"
          x="110"
          y="105"
          width="80"
          height="50"
          fill={selected === 'chest' ? '#ccff00' : 'rgba(255,255,255,0.1)'}
          stroke={selected === 'chest' ? '#ccff00' : '#27272a'}
          strokeWidth="2"
          onClick={() => onSelect('chest')}
          whileHover={{ scale: 1.05 }}
          className="cursor-pointer transition-all duration-300"
        />

        {/* Core/Waist */}
        <motion.rect
          data-testid="body-part-waist"
          x="115"
          y="160"
          width="70"
          height="60"
          fill={selected === 'waist' ? '#ccff00' : 'rgba(255,255,255,0.1)'}
          stroke={selected === 'waist' ? '#ccff00' : '#27272a'}
          strokeWidth="2"
          onClick={() => onSelect('waist')}
          whileHover={{ scale: 1.05 }}
          className="cursor-pointer transition-all duration-300"
        />

        {/* Back (position adjusted to not overlap chest) */}
        <motion.rect
          data-testid="body-part-back"
          x="220"
          y="110"
          width="60"
          height="100"
          fill={selected === 'back' ? '#ccff00' : 'rgba(255,255,255,0.05)'}
          stroke={selected === 'back' ? '#ccff00' : '#52525b'}
          strokeWidth="2"
          strokeDasharray="5,5"
          onClick={() => onSelect('back')}
          whileHover={{ scale: 1.05 }}
          className="cursor-pointer transition-all duration-300"
        />

        {/* Legs */}
        <motion.rect
          data-testid="body-part-upper-legs"
          x="120"
          y="225"
          width="25"
          height="100"
          fill={selected === 'upper legs' ? '#ccff00' : 'rgba(255,255,255,0.1)'}
          stroke={selected === 'upper legs' ? '#ccff00' : '#27272a'}
          strokeWidth="2"
          onClick={() => onSelect('upper legs')}
          whileHover={{ scale: 1.05 }}
          className="cursor-pointer transition-all duration-300"
        />
        <motion.rect
          x="155"
          y="225"
          width="25"
          height="100"
          fill={selected === 'upper legs' ? '#ccff00' : 'rgba(255,255,255,0.1)'}
          stroke={selected === 'upper legs' ? '#ccff00' : '#27272a'}
          strokeWidth="2"
          onClick={() => onSelect('upper legs')}
          whileHover={{ scale: 1.05 }}
          className="cursor-pointer transition-all duration-300"
        />

        {/* Labels */}
        {bodyParts.map(part => (
          selected === part.id && (
            <text
              key={part.id}
              x={part.x}
              y={part.y}
              textAnchor="middle"
              fill="#000"
              fontSize="12"
              fontWeight="bold"
              fontFamily="'Unbounded', sans-serif"
            >
              {part.label.toUpperCase()}
            </text>
          )
        ))}
      </svg>

      {selected && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="text-2xl font-black text-[#ccff00] uppercase">{selected}</div>
          <div className="text-sm text-zinc-500 mt-2">Selected Muscle Group</div>
        </motion.div>
      )}
    </div>
  );
};

export default MuscleDiagram;