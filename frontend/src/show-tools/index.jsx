import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useUser } from '@clerk/clerk-react';
import { Toaster, toast } from 'react-hot-toast';
import { toolIcons } from '@/toolsIcons';
import { FiTrash2 } from 'react-icons/fi';
import Reveal from '@/motion/Reveal';

export default function ShowTools() {
  const [userTools, setUserTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useUser();

  const fetchUserTools = async () => {
    try {
      const response = await axios.get('https://backport-backend.vercel.app/api/gettools');
      setUserTools(response.data);
    } catch {
      toast.error('Error fetching tools.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUserTools(); }, [user]);

  const goDelete = async (toolId) => {
    try {
      const res = await axios.delete('https://backport-backend.vercel.app/api/deletetool', {
        data: { toolId },
      });
      toast.success(res.data.message);
      fetchUserTools();
    } catch {
      toast.error('Error deleting tool.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-wrap gap-3">
        {[0, 1, 2, 3, 4, 5].map((slot) => (
          <div key={slot} className="skeleton h-[86px] w-24 rounded-xl" />
        ))}
      </div>
    );
  }

  if (userTools.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400 text-sm">
        <Toaster position="top-right" />
        No tools added yet.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Toaster position="top-right" />
      {userTools.map((tool, index) => {
        const toolData = toolIcons.find((icon) => icon.name === tool.toolname);
        return (
          <Reveal key={tool._id} delay={index * 45} threshold={0.05}>
            <div
              className="group relative flex w-24 cursor-default flex-col items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white p-3 transition-all duration-500 hover:-translate-y-1 hover:border-gray-300 hover:shadow-lg hover:shadow-gray-900/10"
              style={{ transitionTimingFunction: 'var(--ease-spring)' }}
            >
              {user && (
                <button
                  onClick={() => goDelete(tool._id)}
                  aria-label={`Delete ${tool.toolname}`}
                  className="absolute top-1.5 right-1.5 rounded-md p-1 text-gray-300 opacity-0 transition-all duration-300 hover:bg-red-50 hover:text-red-500 hover:scale-110 focus-visible:opacity-100 group-hover:opacity-100"
                >
                  <FiTrash2 className="text-xs" />
                </button>
              )}

              <span
                className="text-3xl transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
                style={{ transitionTimingFunction: 'var(--ease-spring)' }}
              >
                {toolData ? toolData.icon : null}
              </span>

              <span className="text-center text-xs leading-tight text-gray-600 transition-colors duration-300 group-hover:text-gray-900">
                {tool.toolname}
              </span>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
