import React from 'react';
import { OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CheckCircle2, MessageSquare, Receipt, TrendingUp, Users } from 'lucide-react';
import type { DynamicUiData } from '../../../../types/project';
import { FloatingStage } from '../MotionPrimitives';

export const DynamicUiBlock: React.FC<{
  data: Omit<DynamicUiData, 'kind'>;
  accentColor: string;
}> = ({ data, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const cardSpring = spring({ frame, fps, config: { damping: 15, stiffness: 155 } });
  const halfProgress = frame >= durationInFrames * 0.45;

  const renderHeader = (icon: React.ReactNode, fallbackTitle: string) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '22px 28px',
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {icon}
        <span style={{ fontSize: 30, fontWeight: 800, color: '#ffffff' }}>
          {data.header ?? fallbackTitle}
        </span>
      </div>
      {data.badge ? (
        <span
          style={{
            padding: '6px 16px',
            borderRadius: 999,
            backgroundColor: `${accentColor}22`,
            color: accentColor,
            fontSize: 22,
            fontWeight: 700,
          }}
        >
          {data.badge}
        </span>
      ) : null}
    </div>
  );

  const renderBody = () => {
    switch (data.uiType) {
      case 'dashboard': {
        const metrics = data.metrics ?? [
          { label: 'Today Sales', value: '₹42,500', delta: '+34%' },
          { label: 'New Leads', value: '28', delta: '+18%' },
        ];
        return (
          <>
            {renderHeader(<TrendingUp size={28} color={accentColor} />, 'Business Dashboard')}
            <div style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', gap: 18 }}>
                {metrics.map((m, idx) => {
                  const mAnim = spring({
                    frame: Math.max(0, frame - idx * 6),
                    fps,
                    config: { damping: 14, stiffness: 160 },
                  });
                  return (
                    <div
                      key={idx}
                      style={{
                        flex: 1,
                        padding: '22px',
                        borderRadius: 22,
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.09)',
                        transform: `scale(${0.9 + mAnim * 0.1})`,
                        opacity: mAnim,
                      }}
                    >
                      <div style={{ fontSize: 22, color: 'rgba(203,213,225,0.8)' }}>{m.label}</div>
                      <div style={{ fontSize: 42, fontWeight: 900, color: '#ffffff', marginTop: 6 }}>
                        {m.value}
                      </div>
                      {m.delta ? (
                        <div style={{ fontSize: 22, fontWeight: 700, color: '#10b981', marginTop: 4 }}>
                          {m.delta}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, height: 150, paddingTop: 12 }}>
                {[38, 54, 48, 72, 66, 94].map((h, i) => {
                  const barAnim = spring({
                    frame: Math.max(0, frame - (10 + i * 3)),
                    fps,
                    config: { damping: 16, stiffness: 140 },
                  });
                  return (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: `${h * barAnim}%`,
                        borderRadius: 12,
                        background:
                          i === 5
                            ? `linear-gradient(180deg, ${accentColor}, #8b5cf6)`
                            : `${accentColor}44`,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </>
        );
      }

      case 'crm': {
        const rows = data.rows ?? [
          { name: 'Rahul Sharma', detail: 'Website Enquiry', status: 'New', nextStatus: 'Booked ✓' },
          { name: 'Ananya Roy', detail: 'SEO Audit', status: 'Pending', nextStatus: 'Active' },
        ];
        return (
          <>
            {renderHeader(<Users size={28} color={accentColor} />, 'CRM Lead Pipeline')}
            <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {rows.map((row, idx) => {
                const rAnim = spring({
                  frame: Math.max(0, frame - idx * 7),
                  fps,
                  config: { damping: 15, stiffness: 160 },
                });
                const activeStatus = halfProgress && row.nextStatus ? row.nextStatus : row.status;
                const isBooked = halfProgress && Boolean(row.nextStatus);
                return (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '18px 22px',
                      borderRadius: 20,
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      border: `1.5px solid ${isBooked ? '#10b98166' : 'rgba(255,255,255,0.08)'}`,
                      opacity: rAnim,
                      transform: `translateX(${interpolate(rAnim, [0, 1], [30, 0])}px)`,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: '#ffffff' }}>{row.name}</div>
                      <div style={{ fontSize: 22, color: 'rgba(203,213,225,0.75)' }}>{row.detail}</div>
                    </div>
                    <div
                      style={{
                        padding: '8px 18px',
                        borderRadius: 999,
                        backgroundColor: isBooked ? 'rgba(16,185,129,0.2)' : `${accentColor}22`,
                        color: isBooked ? '#10b981' : accentColor,
                        fontSize: 22,
                        fontWeight: 800,
                      }}
                    >
                      {activeStatus}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        );
      }

      case 'invoice': {
        const items = data.items ?? [
          { name: 'Custom Web App', amount: '₹25,000' },
          { name: 'Local SEO Setup', amount: '₹8,000' },
        ];
        return (
          <>
            {renderHeader(<Receipt size={28} color={accentColor} />, 'Auto Invoice')}
            <div style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {items.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 28,
                    color: '#e2e8f0',
                    paddingBottom: 12,
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <span>{item.name}</span>
                  <span style={{ fontWeight: 800, color: '#ffffff' }}>{item.amount}</span>
                </div>
              ))}
              {data.total ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 34, fontWeight: 900, color: accentColor, marginTop: 6 }}>
                  <span>Total</span>
                  <span>{data.total}</span>
                </div>
              ) : null}
              <div
                style={{
                  marginTop: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  padding: '16px',
                  borderRadius: 18,
                  backgroundColor: halfProgress ? 'rgba(16,185,129,0.2)' : `${accentColor}22`,
                  color: halfProgress ? '#10b981' : accentColor,
                  fontSize: 26,
                  fontWeight: 800,
                }}
              >
                <CheckCircle2 size={26} />
                <span>{data.footerAction ?? 'Sent via WhatsApp ✓'}</span>
              </div>
            </div>
          </>
        );
      }

      case 'chat': {
        const messages = data.messages ?? [
          { sender: 'customer' as const, text: 'Price ও Demo দেখতে চাই।' },
          { sender: 'bot' as const, text: 'অবশ্যই! এই নিন লাইভ ডেমো লিংক ✓' },
        ];
        return (
          <>
            {renderHeader(<MessageSquare size={28} color="#10b981" />, 'WhatsApp Automation')}
            <div style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: 18 }}>
              {messages.map((msg, idx) => {
                const msgAnim = spring({
                  frame: Math.max(0, frame - idx * 14),
                  fps,
                  config: { damping: 14, stiffness: 165 },
                });
                const isBot = msg.sender === 'bot';
                return (
                  <div
                    key={idx}
                    style={{
                      alignSelf: isBot ? 'flex-end' : 'flex-start',
                      maxWidth: '82%',
                      padding: '18px 24px',
                      borderRadius: 22,
                      backgroundColor: isBot ? '#10b981' : 'rgba(255,255,255,0.1)',
                      color: isBot ? '#060913' : '#ffffff',
                      fontSize: 28,
                      fontWeight: isBot ? 800 : 600,
                      opacity: msgAnim,
                      transform: `translateY(${interpolate(msgAnim, [0, 1], [20, 0])}px)`,
                    }}
                  >
                    {msg.text}
                  </div>
                );
              })}
            </div>
          </>
        );
      }

      case 'recording': {
        return (
          <>
            {renderHeader(<TrendingUp size={26} color={accentColor} />, 'Live Software Demo')}
            <div style={{ width: '100%', height: 420, backgroundColor: '#020617' }}>
              {data.recordingFile ? (
                <OffthreadVideo
                  src={staticFile(`assets/${data.recordingFile}`)}
                  muted
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : null}
            </div>
          </>
        );
      }
    }
  };

  return (
    <FloatingStage floatAmplitude={5} tiltDeg={1.6}>
      <div
        style={{
          width: data.device === 'phone' ? 680 : 880,
          backgroundColor: 'rgba(15, 23, 42, 0.94)',
          border: `2px solid ${accentColor}55`,
          borderRadius: data.device === 'phone' ? 42 : 30,
          overflow: 'hidden',
          boxShadow: `0 28px 80px ${accentColor}26`,
          opacity: cardSpring,
          transform: `scale(${0.92 + cardSpring * 0.08}) translateY(${interpolate(cardSpring, [0, 1], [30, 0])}px)`,
        }}
      >
        {renderBody()}
      </div>
    </FloatingStage>
  );
};
