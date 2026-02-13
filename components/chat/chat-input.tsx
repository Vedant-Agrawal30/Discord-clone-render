"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import axios from "axios";
import qs from "query-string";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useModal } from "@/hooks/use-modal-store";
import { Plus } from "lucide-react";
import { EmojiPicker } from "@/components/emoji-picker";

/* ---------------- Schema ---------------- */

const formSchema = z.object({
  content: z.string().optional(),
});

/* ---------------- Component ---------------- */

interface ChatInputProps {
  apiUrl: string;
  query: Record<string, any>;
  name: string;
  type: "conversation" | "channel";
}

export function ChatInput({
  apiUrl,
  query,
  name,
  type,
}: ChatInputProps) {
  const router = useRouter();
  const { onOpen } = useModal();

  const [isMounted, setIsMounted] = useState(false);
  const [fileUrl, setFileUrl] = useState<string | null>(null); // ⭐ IMPORTANT

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: "",
    },
  });

  const isLoading = form.formState.isSubmitting;

  /* ---------------- SUBMIT ---------------- */

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const url = qs.stringifyUrl({
        url: apiUrl,
        query,
      });

      await axios.post(url, {
        content: values.content || "",
        fileUrl: fileUrl, // ⭐ THIS WAS MISSING BEFORE
      });

      form.reset();
      setFileUrl(null); // reset after send
      router.refresh();
    } catch (error) {
      console.error(error);
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full"
      >
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div className="relative p-4 pb-6">

                  {/* ➕ Upload Button */}
                  <button
                    type="button"
                    onClick={() =>
                      onOpen("messageFile", {
                        apiUrl,
                        query,
                        onUploadComplete: (url: string) => {
                          setFileUrl(url); // ⭐ receive ufsUrl
                        },
                      })
                    }
                    className="absolute top-7 left-8 h-[24px] w-[24px]
                      bg-zinc-500 hover:bg-zinc-600
                      rounded-full p-1 flex items-center justify-center"
                  >
                    <Plus className="text-white h-4 w-4" />
                  </button>

                  {/* 💬 Input */}
                  <Input
                    disabled={isLoading}
                    placeholder={`Message ${
                      type === "conversation"
                        ? name
                        : "#" + name
                    }`}
                    className="px-14 py-6 bg-zinc-200/90 dark:bg-zinc-700/75
                      border-none focus-visible:ring-0
                      text-zinc-600 dark:text-zinc-200"
                    {...field}
                  />

                  {/* 😊 Emoji Picker */}
                  <div className="absolute top-7 right-8">
                    {isMounted && (
                      <EmojiPicker
                        onChange={(emoji) =>
                          form.setValue(
                            "content",
                            (field.value || "") + emoji
                          )
                        }
                      />
                    )}
                  </div>

                  {/* hidden submit */}
                  <button type="submit" className="hidden" />
                </div>
              </FormControl>
            </FormItem>
          )}
        />
      </form>
    </Form>
  );
}
