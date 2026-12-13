import { useCallback, useEffect, useRef, useState } from 'react'
import { createConsumer, Subscription } from '@rails/actioncable'
import { useSelector } from 'src/hooks'
import { sendHbAlert } from 'src/components/HoneybadgerProvider'

const CABLE_URL = `${import.meta.env.VITE_API_BASE_URL}/cable`
const consumer = createConsumer(CABLE_URL)

interface WebsocketMessage {
  type: string
  data: any
}

const handleWebsocketError = (e: unknown) => {
  if (typeof e === 'object') {
    sendHbAlert({
      name: 'Error in websocket',
      context: {
        ...e,
        message: e,
      },
    })
  }
}

export const useWebsocket = (channelName: string, onMessage: Function | null, extraOptions: object = {}, isExternal = false) => {
  const [ channel, setChannel ] = useState<Subscription>()
  const [ connected, setConnected ] = useState(false)
  const [ wsUserId, setWsUserId ] = useState<string>()
  const [ error, setError ] = useState(false)
  const extraOptionsRef = useRef(extraOptions)
  const isOnline = useSelector(state => state.misc.isOnline)
  const onMessageRef = useRef<Function | null>(null)
  onMessageRef.current = onMessage

  useEffect(() => {
    if (isExternal) {
      // Don't show external puzzles on TV
      return
    }

    let _channel: Subscription | undefined
    // Extra flag to prevent old callback from updating a new subscription
    let subscriptionActive = true

    try {
      _channel = consumer.subscriptions.create({ ...extraOptionsRef.current, channel: channelName }, {
        received(message: WebsocketMessage) {
          if (!subscriptionActive) { return }
          console.info('[ws] Received', message)
          switch (message.type) {
            case '__init__':
              setWsUserId(message.data)
              break
            default:
              onMessageRef.current?.(message)
              break
          }
        },

        initialized() {
          if (!subscriptionActive) { return }
          console.info('[ws] Channel initialized')
        },

        // Called when the subscription is ready for use on the server.
        connected() {
          if (!subscriptionActive) { return }
          console.info('[ws] Websocket connected')
          setConnected(true)
        },

        // Called when the Websocket connection is closed.
        disconnected() {
          if (!subscriptionActive) { return }
          console.info('[ws] Websocket disconnected')
          setConnected(false)
        },

        // Called when the subscription is rejected by the server.
        rejected() {
          if (!subscriptionActive) { return }
          console.error('[ws] Connection rejected')
          setError(true)
        },
      })

      setChannel(_channel)
      console.info('[ws] Created subscription')
    } catch (e) {
      handleWebsocketError(e)
    }

    return () => {
      subscriptionActive = false
      try {
        if (_channel) {
          _channel.unsubscribe()
        }
      } catch (e) {
        handleWebsocketError(e)
      }
      setChannel(undefined)
      setConnected(false)
      setWsUserId(undefined)
      setError(false)
      console.info('[ws] Unsubscribing')
    }
  }, [channelName, isExternal])

  const sendMessage = useCallback((message: WebsocketMessage) => {
    if (!channel) {
      console.warn("[ws] Didn't send message because channel not initialized")
      return
    }
    console.info('[ws] Sending', message)
    channel.send(message)
  }, [channel])

  return {
    ready: Boolean(connected && wsUserId),
    sendMessage,
    error: error || !isOnline,
    errorReason: error ? 'rejected' : !isOnline ? 'offline' : null,
  }
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => consumer.disconnect())
}
