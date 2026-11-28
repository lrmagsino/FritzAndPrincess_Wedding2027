"use client";

import {
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import { getGoogleMapsSearchUrl, getValidMapUrl } from "@/lib/maps";
import { useReducedMotion } from "@/lib/motion";
import { weddingEvents } from "@/lib/wedding";

type WeddingEvent = (typeof weddingEvents)[number];
type VenueId = "ceremony" | "reception";
type MapPoint = { x: number; y: number };
type Pan = { x: number; y: number };
type DragOrigin = { pointerId: number; x: number; y: number; panX: number; panY: number };

const mapWidth = 1000;
const mapHeight = 700;
const ceremonyEvent = getVenueEvent("ceremony");
const receptionEvent = getVenueEvent("reception");
const venues = [ceremonyEvent, receptionEvent];

function getVenueEvent(id: VenueId) {
  const event = weddingEvents.find((venue) => venue.id === id);
  if (!event) throw new Error(`Missing wedding venue: ${id}`);
  return event;
}

function getMapPoint(event: WeddingEvent): MapPoint {
  const longitudes = venues.map((venue) => venue.coordinates.longitude);
  const latitudes = venues.map((venue) => venue.coordinates.latitude);
  const longitudeRange = Math.max(...longitudes) - Math.min(...longitudes) || 1;
  const latitudeRange = Math.max(...latitudes) - Math.min(...latitudes) || 1;
  const longitudeProgress =
    (event.coordinates.longitude - Math.min(...longitudes)) / longitudeRange;
  const latitudeProgress = (Math.max(...latitudes) - event.coordinates.latitude) / latitudeRange;

  return {
    x: 255 + longitudeProgress * 490,
    y: 205 + latitudeProgress * 280,
  };
}

function getMapLink(event: WeddingEvent) {
  return (
    getValidMapUrl(event.mapUrl) ??
    getGoogleMapsSearchUrl([event.venue, event.address, event.location].join(", "))
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function MapArtwork({
  id,
  routePath,
  ceremonyPoint,
  receptionPoint,
  location,
  animated,
}: {
  id: string;
  routePath: string;
  ceremonyPoint: MapPoint;
  receptionPoint: MapPoint;
  location: string;
  animated: boolean;
}) {
  const planeTransform = `translate(${(ceremonyPoint.x + receptionPoint.x) / 2} ${(ceremonyPoint.y + receptionPoint.y) / 2}) rotate(38)`;

  return (
    <svg
      className="journey-map-svg"
      viewBox={`0 0 ${mapWidth} ${mapHeight}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id={`${id}-grain`} width="34" height="34" patternUnits="userSpaceOnUse">
          <path d="M0 33.5h34M33.5 0v34" fill="none" stroke="#BDBFC4" strokeWidth="0.7" />
          <circle cx="4" cy="5" r="1" fill="#A7A9AF" opacity="0.42" />
        </pattern>
        <clipPath id={`${id}-route-clip`} clipPathUnits="userSpaceOnUse">
          <rect
            className={animated ? "journey-map-route-wipe" : ""}
            x="0"
            y="0"
            width={mapWidth}
            height={mapHeight}
          />
        </clipPath>
      </defs>

      <rect width={mapWidth} height={mapHeight} fill="#F4EDE3" />
      <rect width={mapWidth} height={mapHeight} fill={`url(#${id}-grain)`} opacity="0.32" />

      <g className="journey-map-contours" fill="none" stroke="#A7A9AF" strokeWidth="1.5">
        <path d="M-40 152C102 72 220 79 333 134s180 71 282 19 218-90 425-5" />
        <path d="M-45 178c149-74 258-64 363-14s190 76 304 23 223-84 411-8" />
        <path d="M-50 205c151-69 261-56 370-9s196 76 313 27 224-79 405-13" />
        <path d="M-42 538c126-62 244-58 360-10s185 63 292 17 229-87 430-14" />
        <path d="M-48 566c134-66 257-61 377-12s187 62 301 12 225-83 420-10" />
        <path d="M-54 594c143-68 263-64 389-13s190 61 307 8 225-78 411-5" />
      </g>

      <g className="journey-map-blocks" fill="#FBF8F3" stroke="#C9C4BD" strokeWidth="2">
        <rect x="58" y="270" width="82" height="48" rx="8" transform="rotate(-8 99 294)" />
        <rect x="152" y="326" width="70" height="43" rx="8" transform="rotate(7 187 347)" />
        <rect x="790" y="184" width="88" height="48" rx="8" transform="rotate(8 834 208)" />
        <rect x="844" y="276" width="72" height="46" rx="8" transform="rotate(-7 880 299)" />
        <rect x="101" y="448" width="78" height="44" rx="8" transform="rotate(8 140 470)" />
        <rect x="816" y="500" width="78" height="48" rx="8" transform="rotate(-9 855 524)" />
      </g>

      <g className="journey-map-roads" fill="none" strokeLinecap="round">
        <path
          d="M-25 388c142-92 255-113 370-77 108 34 176 130 284 125 105-5 204-93 404-82"
          stroke="#BDBFC4"
          strokeWidth="35"
        />
        <path
          d="M-25 388c142-92 255-113 370-77 108 34 176 130 284 125 105-5 204-93 404-82"
          stroke="#FBF8F3"
          strokeWidth="27"
        />
        <path
          d="M370-32c-25 112-8 197 61 271 56 60 146 86 180 179 28 75 4 175-16 314"
          stroke="#BDBFC4"
          strokeWidth="23"
        />
        <path
          d="M370-32c-25 112-8 197 61 271 56 60 146 86 180 179 28 75 4 175-16 314"
          stroke="#FBF8F3"
          strokeWidth="16"
        />
        <path
          d="M-10 388c142-92 255-113 370-77 108 34 176 130 284 125 105-5 204-93 404-82"
          stroke="#A7A9AF"
          strokeWidth="1.7"
          strokeDasharray="3 11"
        />
      </g>

      <g className="journey-map-clouds" fill="#FBF8F3" stroke="#BDBFC4" strokeWidth="2">
        <path d="M91 96h101a22 22 0 0 0 0-44 31 31 0 0 0-59-8 25 25 0 0 0-42 22 15 15 0 0 0 0 30Z" />
        <path d="M686 93h88a19 19 0 0 0 0-38 28 28 0 0 0-53-7 22 22 0 0 0-35 19 13 13 0 0 0 0 26Z" />
      </g>

      <g className="journey-map-sparkles" fill="#A3304A">
        <path d="m244 102 5 14 14 5-14 5-5 14-5-14-14-5 14-5Z" />
        <path d="m824 420 4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" />
        <circle cx="310" cy="76" r="3" />
        <circle cx="746" cy="126" r="2.5" />
        <circle cx="937" cy="397" r="3" />
      </g>

      <path
        className="journey-map-route-base"
        d={routePath}
        fill="none"
        stroke="#5E1428"
        strokeWidth="4"
        strokeDasharray="3 13"
        strokeLinecap="round"
      />
      <path
        className="journey-map-route-highlight"
        d={routePath}
        fill="none"
        stroke="#CDB89A"
        strokeWidth="5"
        strokeLinecap="round"
        clipPath={`url(#${id}-route-clip)`}
      />
      {animated ? (
        <g className="journey-map-route-traveler">
          <animateMotion dur="7s" begin="1.1s" repeatCount="indefinite" path={routePath} />
          <circle r="7" fill="#FBF8F3" stroke="#A3304A" strokeWidth="3" />
          <circle r="13" fill="none" stroke="#A3304A" strokeWidth="2" opacity="0.34">
            <animate attributeName="r" values="8;16;8" dur="1.8s" repeatCount="indefinite" />
            <animate
              attributeName="opacity"
              values="0.5;0;0.5"
              dur="1.8s"
              repeatCount="indefinite"
            />
          </circle>
        </g>
      ) : null}

      <g
        className="journey-map-church"
        transform={`translate(${ceremonyPoint.x} ${ceremonyPoint.y - 60})`}
        stroke="#3A0A16"
        strokeLinejoin="round"
      >
        <g className="journey-map-landmark-rise">
          <path d="M-43 8 0-24 43 8" fill="#CDB89A" strokeWidth="3" />
          <rect x="-34" y="8" width="68" height="48" rx="2" fill="#FBF8F3" strokeWidth="3" />
          <rect x="18" y="-13" width="17" height="27" rx="2" fill="#FBF8F3" strokeWidth="3" />
          <path d="M26.5-25v-10m-5 5h10" fill="none" strokeWidth="3" />
          <path
            d="M-8 56V37a8 8 0 0 1 16 0v19M-25 24h9v12h-9zm41 0h9v12h-9z"
            fill="#BDBFC4"
            strokeWidth="2"
          />
        </g>
      </g>

      <g
        className="journey-map-reception"
        transform={`translate(${receptionPoint.x} ${receptionPoint.y - 60})`}
        stroke="#3A0A16"
        strokeLinejoin="round"
      >
        <g className="journey-map-landmark-rise">
          <path d="M-49 14Q0-26 49 14" fill="#CDB89A" strokeWidth="3" />
          <rect x="-42" y="14" width="84" height="44" rx="3" fill="#FBF8F3" strokeWidth="3" />
          <path d="M-42 26h84M-30 20v12m20-12v12m20-12v12m20-12v12" fill="none" strokeWidth="2" />
          <path
            d="M-11 58V42a11 11 0 0 1 22 0v16M-34 38h12v10h-12zm44 0h12v10H10z"
            fill="#BDBFC4"
            strokeWidth="2"
          />
        </g>
      </g>

      <g transform="translate(902 112)">
        <circle r="49" fill="#FBF8F3" stroke="#172235" strokeWidth="2" />
        <circle r="38" fill="none" stroke="#BDBFC4" strokeWidth="1.5" />
        <g className="journey-map-compass-needle">
          <path d="M0-32 10 5 0 0-10 5Z" fill="#A3304A" />
          <path d="M0 32-10-5 0 0 10-5Z" fill="#172235" />
        </g>
        <path d="M0-44v8m44 36h-8M0 44v-8m-44-36h8" stroke="#172235" strokeWidth="2" />
        <text x="0" y="-57" textAnchor="middle">
          N
        </text>
      </g>

      <text className="journey-map-region-label" x="500" y="660" textAnchor="middle">
        {location.toUpperCase()}
      </text>

      {animated ? (
        <g className="journey-map-airplane">
          <animateMotion
            dur="8s"
            begin="0.7s"
            repeatCount="indefinite"
            rotate="auto"
            path={routePath}
          />
          <path
            d="m0-18 5 17 16 9-2 4-14-3 1 13-6 3-6-3 1-13-14 3-2-4 16-9Z"
            fill="#172235"
            stroke="#FBF8F3"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>
      ) : (
        <g className="journey-map-airplane journey-map-airplane-still" transform={planeTransform}>
          <path
            d="m0-18 5 17 16 9-2 4-14-3 1 13-6 3-6-3 1-13-14 3-2-4 16-9Z"
            fill="#172235"
            stroke="#FBF8F3"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
}

export function VenueIllustratedMap({
  event,
  expanded = false,
  className = "",
  onSelectEvent,
  onViewDetails,
  onRequestClose,
}: {
  event: WeddingEvent;
  expanded?: boolean;
  className?: string;
  onSelectEvent: (event: WeddingEvent) => void;
  onViewDetails: (event: WeddingEvent) => void;
  onRequestClose?: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragOrigin | null>(null);
  const mapId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [zoom, setZoom] = useState(expanded ? 1.07 : 1);
  const [pan, setPan] = useState<Pan>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const ceremonyPoint = getMapPoint(ceremonyEvent);
  const receptionPoint = getMapPoint(receptionEvent);
  const routePath = `M ${ceremonyPoint.x} ${ceremonyPoint.y} C ${ceremonyPoint.x + 145} ${ceremonyPoint.y - 50}, ${receptionPoint.x - 145} ${receptionPoint.y + 48}, ${receptionPoint.x} ${receptionPoint.y}`;

  const selectVenue = (venue: WeddingEvent) => {
    onSelectEvent(venue);
    setShowInfo(true);
  };

  const resetMap = () => {
    setZoom(expanded ? 1.07 : 1);
    setPan({ x: 0, y: 0 });
  };

  const changeZoom = (change: number) => {
    setZoom((current) => {
      const nextZoom = Math.min(1.7, Math.max(1, current + change));
      if (nextZoom === 1) setPan({ x: 0, y: 0 });
      return nextZoom;
    });
  };

  const onWheel = (wheelEvent: ReactWheelEvent<HTMLDivElement>) => {
    if (!expanded) return;
    wheelEvent.preventDefault();
    changeZoom(wheelEvent.deltaY < 0 ? 0.12 : -0.12);
  };

  const onStageKeyDown = (keyboardEvent: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!expanded) return;
    const step = 24;
    if (keyboardEvent.key === "+" || keyboardEvent.key === "=") {
      keyboardEvent.preventDefault();
      changeZoom(0.12);
      return;
    }
    if (keyboardEvent.key === "-") {
      keyboardEvent.preventDefault();
      changeZoom(-0.12);
      return;
    }
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(keyboardEvent.key)) return;
    keyboardEvent.preventDefault();
    setPan((current) => ({
      x:
        keyboardEvent.key === "ArrowLeft"
          ? current.x + step
          : keyboardEvent.key === "ArrowRight"
            ? current.x - step
            : current.x,
      y:
        keyboardEvent.key === "ArrowUp"
          ? current.y + step
          : keyboardEvent.key === "ArrowDown"
            ? current.y - step
            : current.y,
    }));
  };

  const onPointerDown = (pointerEvent: ReactPointerEvent<HTMLDivElement>) => {
    if (
      !expanded ||
      (pointerEvent.target instanceof Element && pointerEvent.target.closest("button, a"))
    ) {
      return;
    }
    const stage = pointerEvent.currentTarget;
    stage.setPointerCapture(pointerEvent.pointerId);
    dragRef.current = {
      pointerId: pointerEvent.pointerId,
      x: pointerEvent.clientX,
      y: pointerEvent.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    setIsDragging(true);
  };

  const onPointerMove = (pointerEvent: ReactPointerEvent<HTMLDivElement>) => {
    const origin = dragRef.current;
    const stage = stageRef.current;
    if (!origin || !stage || origin.pointerId !== pointerEvent.pointerId) return;
    const bounds = stage.getBoundingClientRect();
    const maxX = (bounds.width * (zoom - 1)) / 2 + 20;
    const maxY = (bounds.height * (zoom - 1)) / 2 + 20;
    setPan({
      x: Math.max(-maxX, Math.min(maxX, origin.panX + pointerEvent.clientX - origin.x)),
      y: Math.max(-maxY, Math.min(maxY, origin.panY + pointerEvent.clientY - origin.y)),
    });
  };

  const onPointerUp = (pointerEvent: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== pointerEvent.pointerId) return;
    dragRef.current = null;
    setIsDragging(false);
    if (pointerEvent.currentTarget.hasPointerCapture(pointerEvent.pointerId)) {
      pointerEvent.currentTarget.releasePointerCapture(pointerEvent.pointerId);
    }
  };

  const activeMapUrl = getMapLink(event);
  const openingAnimation = expanded && !reducedMotion;
  const stageTransform = `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`;

  return (
    <div
      className={`journey-map-panel${expanded ? " journey-map-panel-expanded" : ""}${className ? ` ${className}` : ""}`}
      data-motion={openingAnimation ? "on" : "off"}
    >
      <div className="journey-map-caption">
        <div>
          <span className="label">Wedding-day journey</span>
          <span className="journey-map-caption-note">Illustrative · not to scale</span>
        </div>
        {expanded && onRequestClose ? (
          <button type="button" className="journey-map-close" onClick={onRequestClose}>
            Close map
          </button>
        ) : null}
      </div>
      <div
        ref={stageRef}
        className={`journey-map-stage${isDragging ? " is-dragging" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        onKeyDown={onStageKeyDown}
        role="group"
        aria-label="Illustrated map connecting the ceremony and reception venues"
        tabIndex={expanded ? 0 : -1}
      >
        <div className="journey-map-world" style={{ transform: stageTransform }}>
          <MapArtwork
            id={mapId}
            routePath={routePath}
            ceremonyPoint={ceremonyPoint}
            receptionPoint={receptionPoint}
            location={event.location}
            animated={openingAnimation}
          />
          {venues.map((venue) => {
            const point = venue.id === ceremonyEvent.id ? ceremonyPoint : receptionPoint;
            const selected = venue.id === event.id;
            return (
              <button
                key={venue.id}
                type="button"
                className={`journey-map-marker${selected ? " is-selected" : ""}`}
                style={{
                  left: `${(point.x / mapWidth) * 100}%`,
                  top: `${(point.y / mapHeight) * 100}%`,
                }}
                aria-pressed={selected}
                aria-label={`Show ${venue.title} venue details: ${venue.venue}`}
                onClick={() => selectVenue(venue)}
              >
                <span className="journey-map-marker-pin">
                  <PinIcon />
                </span>
                <span className="journey-map-marker-label">{venue.title}</span>
              </button>
            );
          })}
        </div>

        {showInfo ? (
          <section
            className="journey-map-info-card"
            aria-label={`${event.title} venue information`}
          >
            <button
              type="button"
              className="journey-map-info-close"
              onClick={() => setShowInfo(false)}
              aria-label="Close venue information"
            >
              ×
            </button>
            <div className="journey-map-info-heading">
              <span className="journey-map-info-icon">
                <PinIcon />
              </span>
              <div>
                <p className="label">{event.title} destination</p>
                <h3>{event.venue}</h3>
              </div>
            </div>
            <p className="journey-map-info-description">{event.description}</p>
            <p>{event.address}</p>
            <p className="journey-map-info-meta">
              {event.location} · {event.date} · {event.time}
            </p>
            <div className="journey-map-info-actions">
              <button
                type="button"
                className="btn btn-solid"
                data-card-transition={expanded ? undefined : ""}
                onClick={() => onViewDetails(event)}
              >
                View Details
              </button>
              <a href={activeMapUrl} target="_blank" rel="noopener noreferrer">
                Open in Google Maps <span aria-hidden="true">↗</span>
              </a>
            </div>
          </section>
        ) : null}
      </div>

      {expanded ? (
        <div className="journey-map-controls" role="group" aria-label="Illustrated map controls">
          <span className="journey-map-selected-location">
            <PinIcon />
            {event.title}
          </span>
          <div className="journey-map-zoom-controls" role="group" aria-label="Map zoom">
            <button
              type="button"
              className="journey-map-zoom"
              onClick={() => changeZoom(0.12)}
              disabled={zoom >= 1.7}
              aria-label="Zoom in on illustrated map"
            >
              +
            </button>
            <button
              type="button"
              className="journey-map-zoom"
              onClick={() => changeZoom(-0.12)}
              disabled={zoom <= 1}
              aria-label="Zoom out on illustrated map"
            >
              −
            </button>
            <button type="button" className="journey-map-reset" onClick={resetMap}>
              Reset map
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
